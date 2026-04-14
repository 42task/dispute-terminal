import type Database from "better-sqlite3";

const SINGLETON_KEY = "default";

export type InitialSystemSettingsInput = {
  apiKey: string;
  baseUrl: string;
  model: string;
};

type StoredSystemSettingsRow = {
  providerType: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  configuredAt: string;
};

export function createSystemSettingsRepository(db: Database.Database) {
  function getStoredSettings() {
    return (
      db
        .prepare(
          `
            SELECT
              provider_type AS providerType,
              api_key AS apiKey,
              base_url AS baseUrl,
              model,
              configured_at AS configuredAt
            FROM system_settings
            WHERE singleton_key = ?
          `
        )
        .get(SINGLETON_KEY) as StoredSystemSettingsRow | undefined
    );
  }

  function getBootstrapStatus() {
    const stored = getStoredSettings();

    if (!stored) {
      return { configured: false as const };
    }

    return {
      configured: true as const,
      providerType: stored.providerType,
      baseUrl: stored.baseUrl,
      model: stored.model
    };
  }

  function createInitialSettings(input: InitialSystemSettingsInput) {
    const existing = getStoredSettings();

    if (existing) {
      return null;
    }

    const configuredAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO system_settings (
        singleton_key,
        provider_type,
        api_key,
        base_url,
        model,
        configured_at
      )
      VALUES (
        @singletonKey,
        @providerType,
        @apiKey,
        @baseUrl,
        @model,
        @configuredAt
      )
    `).run({
      singletonKey: SINGLETON_KEY,
      providerType: "openai_compatible",
      apiKey: input.apiKey,
      baseUrl: input.baseUrl,
      model: input.model,
      configuredAt
    });

    return getBootstrapStatus();
  }

  return {
    getStoredSettings,
    getBootstrapStatus,
    createInitialSettings
  };
}
