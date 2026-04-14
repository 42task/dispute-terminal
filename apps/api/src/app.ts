import { existsSync } from "node:fs";
import { resolve } from "node:path";
import express from "express";
import { loadConfig, type AppConfig } from "./config.js";
import { openDatabase } from "./db/database.js";
import { createDisputeRepository } from "./repositories/dispute-repository.js";
import { createSystemSettingsRepository } from "./repositories/system-settings-repository.js";
import { createDisputesRouter } from "./routes/disputes.js";
import { createSystemRouter } from "./routes/system.js";
import { createAttachmentStorage } from "./services/attachment-storage.js";

export type AppDependencies = {
  config?: AppConfig;
  repository?: ReturnType<typeof createDisputeRepository>;
  systemSettingsRepository?: ReturnType<typeof createSystemSettingsRepository>;
  storage?: ReturnType<typeof createAttachmentStorage>;
};

export function createApp(dependencies: AppDependencies = {}) {
  const config = dependencies.config ?? loadConfig();
  const db = openDatabase(config.databasePath);
  const repository = dependencies.repository ?? createDisputeRepository(db);
  const systemSettingsRepository =
    dependencies.systemSettingsRepository ?? createSystemSettingsRepository(db);
  const storage = dependencies.storage ?? createAttachmentStorage(config.uploadDir);
  const app = express();

  app.use(express.json());
  app.use("/uploads", express.static(config.uploadDir));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/disputes", createDisputesRouter(repository, storage));
  app.use("/api/system", createSystemRouter(systemSettingsRepository));

  const webDistPath = resolve(process.cwd(), "apps/web/dist");

  if (existsSync(webDistPath)) {
    app.use(express.static(webDistPath));
    app.get(/^(?!\/api|\/uploads).*/, (_request, response) => {
      response.sendFile(resolve(webDistPath, "index.html"));
    });
  }

  return app;
}
