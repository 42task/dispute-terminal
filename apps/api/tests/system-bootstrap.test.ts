import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

function prepareTempEnv() {
  const baseDir = mkdtempSync(join(tmpdir(), "dispute-terminal-bootstrap-"));

  process.env.DATABASE_PATH = join(baseDir, "test.sqlite");
  process.env.UPLOAD_DIR = join(baseDir, "uploads");

  return baseDir;
}

describe("system bootstrap", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length) {
      const next = tempDirs.pop();
      if (next) {
        rmSync(next, { recursive: true, force: true });
      }
    }
  });

  it("reports initialization state and only allows first-time save", async () => {
    const tempDir = prepareTempEnv();
    tempDirs.push(tempDir);

    const app = createApp();
    const initialResponse = await request(app).get("/api/system/bootstrap");

    const saveResponse = await request(app).post("/api/system/bootstrap").send({
      apiKey: "sk-test",
      baseUrl: "https://example.com/v1",
      model: "gpt-4o-mini"
    });

    const configuredResponse = await request(app).get("/api/system/bootstrap");
    const duplicateResponse = await request(app).post("/api/system/bootstrap").send({
      apiKey: "sk-other",
      baseUrl: "https://example.com/v1",
      model: "gpt-4o"
    });

    expect(initialResponse.status).toBe(200);
    expect(initialResponse.body).toEqual({ configured: false });

    expect(saveResponse.status).toBe(201);
    expect(saveResponse.body.configured).toBe(true);
    expect(saveResponse.body.apiKey).toBeUndefined();

    expect(configuredResponse.status).toBe(200);
    expect(configuredResponse.body).toEqual({
      configured: true,
      providerType: "openai_compatible",
      baseUrl: "https://example.com/v1",
      model: "gpt-4o-mini"
    });

    expect(duplicateResponse.status).toBe(409);
  });
});
