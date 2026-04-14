import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadConfig } from "../src/config";
import { openDatabase } from "../src/db/database";
import { createSystemSettingsRepository } from "../src/repositories/system-settings-repository";
import { resolveOpenAICompatibleConfig } from "../src/services/providers/openai-config";

describe("openai compatible config", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length) {
      const next = tempDirs.pop();
      if (next) {
        rmSync(next, { recursive: true, force: true });
      }
    }
  });

  it("prefers stored bootstrap settings and falls back to env config", () => {
    const tempDir = mkdtempSync(join(tmpdir(), "dispute-terminal-openai-config-"));
    tempDirs.push(tempDir);

    const repository = createSystemSettingsRepository(openDatabase(join(tempDir, "test.sqlite")));
    const config = loadConfig({
      PORT: "3008",
      DATABASE_PATH: join(tempDir, "test.sqlite"),
      UPLOAD_DIR: join(tempDir, "uploads"),
      OPENAI_API_KEY: "env-key",
      OPENAI_BASE_URL: "https://api.openai.com/v1",
      OPENAI_MODEL: "gpt-4o-mini",
      DEEP_THOUGHT_PROBABILITY: "0.042",
      SCHEDULER_INTERVAL_MS: "5000",
      LLM_PROVIDER: "openai"
    });

    expect(resolveOpenAICompatibleConfig(config, repository)).toEqual({
      apiKey: "env-key",
      baseURL: "https://api.openai.com/v1",
      model: "gpt-4o-mini"
    });

    repository.createInitialSettings({
      apiKey: "db-key",
      baseUrl: "https://compatible.example.com/v1",
      model: "deepseek-chat"
    });

    expect(resolveOpenAICompatibleConfig(config, repository)).toEqual({
      apiKey: "db-key",
      baseURL: "https://compatible.example.com/v1",
      model: "deepseek-chat"
    });
  });
});
