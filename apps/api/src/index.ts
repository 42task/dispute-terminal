import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { openDatabase } from "./db/database.js";
import { createDisputeRepository } from "./repositories/dispute-repository.js";
import { createAttachmentStorage } from "./services/attachment-storage.js";
import { FakeVerdictProvider } from "./services/providers/fake.js";
import { OpenAIVerdictProvider } from "./services/providers/openai.js";
import { startScheduler } from "./services/scheduler.js";

const config = loadConfig();
const repository = createDisputeRepository(openDatabase(config.databasePath));
const storage = createAttachmentStorage(config.uploadDir);
const provider =
  config.llmProvider === "fake"
    ? new FakeVerdictProvider()
    : new OpenAIVerdictProvider(config);

const app = createApp({ config, repository, storage });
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
