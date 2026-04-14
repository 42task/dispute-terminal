import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createApp } from "../apps/api/src/app.js";
import { loadConfig } from "../apps/api/src/config.js";
import { openDatabase } from "../apps/api/src/db/database.js";
import { createDisputeRepository } from "../apps/api/src/repositories/dispute-repository.js";
import { createAttachmentStorage } from "../apps/api/src/services/attachment-storage.js";
import { FakeVerdictProvider } from "../apps/api/src/services/providers/fake.js";
import { startScheduler } from "../apps/api/src/services/scheduler.js";

async function main() {
  const tempDir = mkdtempSync(join(tmpdir(), "dispute-terminal-smoke-"));
  let stopScheduler = () => {};
  let server: ReturnType<ReturnType<typeof createApp>["listen"]> | null = null;

  try {
    process.env.DATABASE_PATH = join(tempDir, "smoke.sqlite");
    process.env.UPLOAD_DIR = join(tempDir, "uploads");
    process.env.LLM_PROVIDER = "fake";

    const config = loadConfig();
    const repository = createDisputeRepository(openDatabase(config.databasePath));
    const storage = createAttachmentStorage(config.uploadDir);
    const app = createApp({ config, repository, storage });
    stopScheduler = startScheduler(
      {
        repository,
        provider: new FakeVerdictProvider(undefined, "先别继续制造新的惨剧。"),
        now: () => new Date(),
        random: () => 0.99,
        deepThoughtProbability: config.deepThoughtProbability
      },
      200
    );

    server = app.listen(0);
    await new Promise<void>((resolve) => server!.once("listening", () => resolve()));
    const address = server.address();

    if (!address || typeof address === "string") {
      throw new Error("Failed to get port.");
    }

    const baseUrl = `http://127.0.0.1:${address.port}`;
    const form = new FormData();
    form.set("creatorNickname", "Arthur");
    form.set("title", "要不要今晚继续开会");
    form.set("problemStatement", "每个人都觉得没结果，但每个人都舍不得下班。");
    form.set("optionsJson", JSON.stringify(["继续开", "散会"]));
    form.set("deadlineAt", new Date(Date.now() + 500).toISOString());

    const created = await fetch(`${baseUrl}/api/disputes`, {
      method: "POST",
      body: form
    }).then((response) => response.json());

    await fetch(`${baseUrl}/api/disputes/${created.id}/opinions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nickname: "Ford",
        optionId: created.options[1].id,
        opinionText: "宇宙不会因为我们晚走而更理解我们。"
      })
    });

    await delay(1500);

    const detail = await fetch(`${baseUrl}/api/disputes/${created.id}`).then((response) =>
      response.json()
    );

    if (!detail.verdict?.reasoning) {
      throw new Error("Smoke test failed: no verdict was persisted.");
    }

    console.log("Smoke test passed:", detail.verdict.reasoning);
  } finally {
    stopScheduler();
    await new Promise<void>((resolve) => server?.close(() => resolve()) ?? resolve());
    rmSync(tempDir, { recursive: true, force: true });
  }
}

void main();
