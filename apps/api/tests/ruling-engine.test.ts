import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { openDatabase } from "../src/db/database.js";
import { createDisputeRepository } from "../src/repositories/dispute-repository.js";
import { FakeVerdictProvider } from "../src/services/providers/fake.js";
import { pickPersona } from "../src/services/persona.js";
import { runDueDisputesOnce } from "../src/services/scheduler.js";

describe("ruling engine", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length) {
      const next = tempDirs.pop();
      if (next) {
        rmSync(next, { recursive: true, force: true });
      }
    }
  });

  it("judges a due dispute and persists a verdict", async () => {
    const tempDir = mkdtempSync(join(tmpdir(), "dispute-terminal-ruling-"));
    tempDirs.push(tempDir);

    const db = openDatabase(join(tempDir, "test.sqlite"));
    const repository = createDisputeRepository(db);
    const created = repository.createDispute({
      creatorNickname: "Zaphod",
      title: "要不要先发 demo 再补稳定性",
      problemStatement: "大家都知道这不是个好主意，但大家都很忙。",
      deadlineAt: new Date(Date.now() - 60_000).toISOString(),
      options: ["先发", "先稳"],
      attachments: []
    });

    repository.addOpinion({
      disputeId: created!.id,
      optionId: created!.options[0].id,
      nickname: "Arthur",
      opinionText: "我不喜欢，但我知道你们会这么做。"
    });

    await runDueDisputesOnce({
      repository,
      provider: new FakeVerdictProvider(created!.options[1].id, "先别丢人，后发。"),
      now: () => new Date(),
      random: () => 0.9,
      deepThoughtProbability: 0.042
    });

    const judged = repository.getDisputeById(created!.id);

    expect(judged?.status).toBe("judged");
    expect(judged?.verdict?.chosenOptionId).toBe(created!.options[1].id);
    expect(judged?.verdict?.persona).toBe("marvin");
  });

  it("only rarely selects 深思", () => {
    expect(pickPersona(() => 0.9, 0.042)).toBe("marvin");
    expect(pickPersona(() => 0.01, 0.042)).toBe("deep_thought");
  });
});
