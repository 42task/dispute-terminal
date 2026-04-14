import type { createDisputeRepository } from "../repositories/dispute-repository.js";
import { pickPersona } from "./persona.js";
import type { VerdictProvider } from "./providers/base.js";

type Repository = ReturnType<typeof createDisputeRepository>;

export async function judgeDispute(
  repository: Repository,
  provider: VerdictProvider,
  disputeId: string,
  random: () => number,
  deepThoughtProbability: number
) {
  const dispute = repository.getDisputeById(disputeId);

  if (!dispute || dispute.status !== "judging") {
    return;
  }

  const persona = pickPersona(random, deepThoughtProbability);
  const verdict = await provider.generateVerdict({
    title: dispute.title,
    problemStatement: dispute.problemStatement,
    options: dispute.options.map((option) => ({ id: option.id, label: option.label })),
    opinions: dispute.opinions.map((opinion) => ({
      nickname: opinion.nickname,
      optionId: opinion.optionId,
      opinionText: opinion.opinionText
    })),
    attachments: dispute.attachments.map((attachment) => ({
      mimeType: attachment.mimeType,
      storagePath: attachment.storagePath
    })),
    persona
  });

  const validOptionIds = new Set(dispute.options.map((option) => option.id));

  if (!validOptionIds.has(verdict.chosenOptionId)) {
    throw new Error("Provider selected an unknown option.");
  }

  repository.saveVerdict({
    disputeId,
    chosenOptionId: verdict.chosenOptionId,
    persona,
    reasoning: verdict.reasoning,
    rawProviderResponse: verdict.raw
  });
}
