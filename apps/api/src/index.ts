import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { openDatabase } from "./db/database.js";
import { createDisputeRepository } from "./repositories/dispute-repository.js";
import { createSystemSettingsRepository } from "./repositories/system-settings-repository.js";
import { createAttachmentStorage } from "./services/attachment-storage.js";
import { FakeVerdictProvider } from "./services/providers/fake.js";
import { resolveOpenAICompatibleConfig } from "./services/providers/openai-config.js";
import { OpenAIVerdictProvider } from "./services/providers/openai.js";
import { startScheduler } from "./services/scheduler.js";

const config = loadConfig();
const db = openDatabase(config.databasePath);
const repository = createDisputeRepository(db);
const systemSettingsRepository = createSystemSettingsRepository(db);
const storage = createAttachmentStorage(config.uploadDir);
const provider =
  config.llmProvider === "fake"
    ? new FakeVerdictProvider()
    : new OpenAIVerdictProvider(() =>
        resolveOpenAICompatibleConfig(config, systemSettingsRepository)
      );

const app = createApp({ config, repository, systemSettingsRepository, storage });
const stopScheduler = startScheduler(
  {
    repository,
    provider,
    now: () => new Date(),
    random: Math.random,
    deepThoughtProbability: config.deepThoughtProbability
  },
  config.schedulerIntervalMs
);

const server = app.listen(config.port, () => {
  console.log(`Dispute Terminal API listening on http://localhost:${config.port}`);
});

process.on("SIGTERM", () => {
  stopScheduler();
  server.close();
});
