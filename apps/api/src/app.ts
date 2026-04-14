import express from "express";
import { loadConfig } from "./config.js";
import { openDatabase } from "./db/database.js";
import { createDisputeRepository } from "./repositories/dispute-repository.js";
import { createDisputesRouter } from "./routes/disputes.js";
import { createAttachmentStorage } from "./services/attachment-storage.js";

export function createApp() {
  const config = loadConfig();
  const db = openDatabase(config.databasePath);
  const repository = createDisputeRepository(db);
  const storage = createAttachmentStorage(config.uploadDir);
  const app = express();

  app.use(express.json());
  app.use("/uploads", express.static(config.uploadDir));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/disputes", createDisputesRouter(repository, storage));

  return app;
}
