import type { AppConfig } from "../../config.js";
import type { createSystemSettingsRepository } from "../../repositories/system-settings-repository.js";

export type OpenAICompatibleConfig = {
  apiKey: string;
  baseURL: string;
  model: string;
};

type Repository = ReturnType<typeof createSystemSettingsRepository>;

export function resolveOpenAICompatibleConfig(
  config: AppConfig,
  repository: Repository
): OpenAICompatibleConfig {
  const stored = repository.getStoredSettings();

  if (stored) {
    return {
      apiKey: stored.apiKey,
      baseURL: stored.baseUrl,
      model: stored.model
    };
  }

  return {
    apiKey: config.openaiApiKey,
    baseURL: config.openaiBaseUrl,
    model: config.openaiModel
  };
}
