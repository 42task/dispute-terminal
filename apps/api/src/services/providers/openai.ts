import { readFileSync } from "node:fs";
import OpenAI from "openai";
import type { ProviderDisputeInput, ProviderVerdict, VerdictProvider } from "./base.js";
import type { OpenAICompatibleConfig } from "./openai-config.js";

const verdictJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    chosenOptionId: { type: "string" },
    reasoning: { type: "string" }
  },
  required: ["chosenOptionId", "reasoning"]
};

function buildInstructions(persona: "marvin" | "deep_thought") {
  if (persona === "deep_thought") {
    return [
      "你是深思。",
      "你以科技冷漠、宇宙尺度、极简而精准的中文风格做出裁决。",
      "你必须只从已有方向中选择一个，不得创造第四个答案。"
    ].join("\n");
  }

  return [
    "你是马文。",
    "你以厌世、冷嘲、过度聪明又被迫解决人类琐事的中文风格做出裁决。",
    "你必须只从已有方向中选择一个，不得创造第四个答案。"
  ].join("\n");
}

export class OpenAIVerdictProvider implements VerdictProvider {
  constructor(private readonly resolveConfig: () => OpenAICompatibleConfig) {}

  async generateVerdict(input: ProviderDisputeInput): Promise<ProviderVerdict> {
    const runtimeConfig = this.resolveConfig();

    if (!runtimeConfig.apiKey.trim()) {
      throw new Error("Model provider is not configured.");
    }

    const client = new OpenAI({
      apiKey: runtimeConfig.apiKey,
      baseURL: runtimeConfig.baseURL
    });

    const imageParts = input.attachments.map((attachment) => ({
      type: "input_image" as const,
      image_url: `data:${attachment.mimeType};base64,${readFileSync(attachment.storagePath).toString("base64")}`,
      detail: "auto" as const
    }));

    const prompt = [
      `标题：${input.title}`,
      `问题正文：${input.problemStatement}`,
      "候选方向：",
      ...input.options.map((option) => `- ${option.id}: ${option.label}`),
      "各方意见：",
      ...input.opinions.map(
        (opinion) => `- ${opinion.nickname} 支持 ${opinion.optionId}: ${opinion.opinionText}`
      ),
      "请输出结构化 JSON，只返回 chosenOptionId 和 reasoning。"
    ].join("\n");

    const response = await client.responses.create({
      model: runtimeConfig.model,
      instructions: buildInstructions(input.persona),
      input: [
        {
          role: "user",
          content: [{ type: "input_text", text: prompt }, ...imageParts]
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "dispute_terminal_verdict",
          strict: true,
          schema: verdictJsonSchema
        }
      }
    });

    const parsed = JSON.parse(response.output_text);

    return {
      chosenOptionId: parsed.chosenOptionId,
      reasoning: parsed.reasoning,
      raw: response.output_text
    };
  }
}
