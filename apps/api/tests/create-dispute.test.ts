import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

const ONE_PIXEL_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4////fwAJ+wP+3zP0ygAAAABJRU5ErkJggg==";

function prepareTempEnv() {
  const baseDir = mkdtempSync(join(tmpdir(), "dispute-terminal-create-"));

  process.env.DATABASE_PATH = join(baseDir, "test.sqlite");
  process.env.UPLOAD_DIR = join(baseDir, "uploads");

  return baseDir;
}

describe("POST /api/disputes", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length) {
      const next = tempDirs.pop();
      if (next) rmSync(next, { recursive: true, force: true });
    }
  });

  it("creates a dispute with options and attachments", async () => {
    const tempDir = prepareTempEnv();
    tempDirs.push(tempDir);

    const app = createApp();
    const response = await request(app)
      .post("/api/disputes")
      .field("creatorNickname", "Arthur")
      .field("title", "官网首页要不要重做")
      .field("problemStatement", "现在的首页像一场还没结束的需求事故。")
      .field("optionsJson", JSON.stringify(["立刻重做", "先不动", "局部翻修"]))
      .field("deadlineAt", new Date(Date.now() + 60 * 60 * 1000).toISOString())
      .attach("images", Buffer.from(ONE_PIXEL_PNG, "base64"), "homepage.png");

    expect(response.status).toBe(201);
    expect(response.body.title).toBe("官网首页要不要重做");
    expect(response.body.options).toHaveLength(3);
    expect(response.body.attachments).toHaveLength(1);
    expect(response.body.attachments[0].url).toMatch(/^\/uploads\//);
  });
});
