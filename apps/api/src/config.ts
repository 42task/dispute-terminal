import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3008),
  DATABASE_PATH: z.string().min(1).default("./data/dispute-terminal.sqlite"),
  UPLOAD_DIR: z.string().min(1).default("./data/uploads"),
  OPENAI_API_KEY: z.string().optional().default(""),
  OPENAI_BASE_URL: z.string().trim().url().default("https://api.openai.com/v1"),
  OPENAI_MODEL: z.string().min(1).default("gpt-4o-mini"),
  DEEP_THOUGHT_PROBABILITY: z.coerce.number().min(0).max(1).default(0.042),
  SCHEDULER_INTERVAL_MS: z.coerce.number().int().positive().default(5000),
  LLM_PROVIDER: z.enum(["openai", "fake"]).default("openai")
});

export type AppConfig = {
  port: number;
  databasePath: string;
  uploadDir: string;
  openaiApiKey: string;
  openaiBaseUrl: string;
  openaiModel: string;
  deepThoughtProbability: number;
  schedulerIntervalMs: number;
  llmProvider: "openai" | "fake";
};

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const env = envSchema.parse(source);

  return {
    port: env.PORT,
    databasePath: env.DATABASE_PATH,
    uploadDir: env.UPLOAD_DIR,
    openaiApiKey: env.OPENAI_API_KEY,
    openaiBaseUrl: env.OPENAI_BASE_URL,
    openaiModel: env.OPENAI_MODEL,
    deepThoughtProbability: env.DEEP_THOUGHT_PROBABILITY,
    schedulerIntervalMs: env.SCHEDULER_INTERVAL_MS,
    llmProvider: env.LLM_PROVIDER
  };
}
