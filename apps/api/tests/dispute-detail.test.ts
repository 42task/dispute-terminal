import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

function prepareTempEnv() {
  const baseDir = mkdtempSync(join(tmpdir(), "dispute-terminal-detail-"));

  process.env.DATABASE_PATH = join(baseDir, "test.sqlite");
  process.env.UPLOAD_DIR = join(baseDir, "uploads");

  return baseDir;
}

describe("dispute list/detail/opinions", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length) {
      const next = tempDirs.pop();
      if (next) rmSync(next, { recursive: true, force: true });
    }
  });

  it("lists disputes, returns full detail, and records opinions", async () => {
    const tempDir = prepareTempEnv();
    tempDirs.push(tempDir);

    const app = createApp();
    const created = await request(app)
      .post("/api/disputes")
      .field("creatorNickname", "Ford")
      .field("title", "要不要接这个定制项目")
      .field("problemStatement", "收入很诱人，但方向可能会跑偏。")
      .field("optionsJson", JSON.stringify(["接", "不接"]))
      .field("deadlineAt", new Date(Date.now() + 60 * 60 * 1000).toISOString());

    const disputeId = created.body.id;
    const optionId = created.body.options[0].id;

    const opinionResponse = await request(app)
      .post(`/api/disputes/${disputeId}/opinions`)
      .send({
        nickname: "Trillian",
        optionId,
        opinionText: "先接现金，再处理道德创伤。"
      });

    const detailResponse = await request(app).get(`/api/disputes/${disputeId}`);
    const listResponse = await request(app).get("/api/disputes");

    expect(opinionResponse.status).toBe(201);
    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.opinions).toHaveLength(1);
    expect(detailResponse.body.verdict).toBeNull();
    expect(listResponse.status).toBe(200);
    expect(listResponse.body.items[0].id).toBe(disputeId);
  });
});
