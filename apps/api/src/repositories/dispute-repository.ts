import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import type { StoredAttachment } from "../services/attachment-storage.js";

export type CreateDisputeInput = {
  creatorNickname: string;
  title: string;
  problemStatement: string;
  deadlineAt: string;
  options: string[];
  attachments: StoredAttachment[];
};

type DisputeRecord = {
  id: string;
  title: string;
  problemStatement: string;
  creatorNickname: string;
  status: string;
  deadlineAt: string;
  createdAt: string;
  updatedAt: string;
};

type DisputeOption = {
  id: string;
  label: string;
  displayOrder: number;
};

type DisputeAttachment = {
  id: string;
  originalFilename: string;
  storagePath: string;
  url: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  createdAt: string;
};

type DisputeOpinion = {
  id: string;
  optionId: string;
  nickname: string;
  opinionText: string;
  createdAt: string;
};

type DisputeVerdict = {
  chosenOptionId: string;
  persona: string;
  reasoning: string;
  judgedAt: string;
};

type DisputeDetail = DisputeRecord & {
  options: DisputeOption[];
  attachments: DisputeAttachment[];
  opinions: DisputeOpinion[];
  verdict: DisputeVerdict | null;
};

type DueDispute = {
  id: string;
};

export function createDisputeRepository(db: Database.Database) {
  function getDisputeById(disputeId: string): DisputeDetail | null {
    const dispute = db
      .prepare(
        `
          SELECT
            d.id,
            d.title,
            d.problem_statement AS problemStatement,
            d.creator_nickname AS creatorNickname,
            d.status,
            d.deadline_at AS deadlineAt,
            d.created_at AS createdAt,
            d.updated_at AS updatedAt
          FROM disputes d
          WHERE d.id = ?
        `
      )
      .get(disputeId) as DisputeRecord | undefined;

    if (!dispute) {
      return null;
    }

    const options = db
      .prepare(
        `
          SELECT id, label, display_order AS displayOrder
          FROM dispute_options
          WHERE dispute_id = ?
          ORDER BY display_order ASC
        `
      )
      .all(disputeId) as DisputeOption[];

    const attachments = db
      .prepare(
        `
          SELECT
            id,
            original_filename AS originalFilename,
            storage_path AS storagePath,
            public_url AS url,
            mime_type AS mimeType,
            file_size AS fileSize,
            width,
            height,
            created_at AS createdAt
          FROM dispute_attachments
          WHERE dispute_id = ?
          ORDER BY created_at ASC
        `
      )
      .all(disputeId) as DisputeAttachment[];

    const opinions = db
      .prepare(
        `
          SELECT
            id,
            option_id AS optionId,
            nickname,
            opinion_text AS opinionText,
            created_at AS createdAt
          FROM dispute_opinions
          WHERE dispute_id = ?
          ORDER BY created_at ASC
        `
      )
      .all(disputeId) as DisputeOpinion[];

    const verdict =
      (db
        .prepare(
          `
            SELECT
              chosen_option_id AS chosenOptionId,
              persona,
              reasoning_text AS reasoning,
              judged_at AS judgedAt
            FROM dispute_verdicts
            WHERE dispute_id = ?
          `
        )
        .get(disputeId) as DisputeVerdict | undefined) ?? null;

    return {
      ...dispute,
      options,
      attachments,
      opinions,
      verdict
    };
  }

  function createDispute(input: CreateDisputeInput) {
    const disputeId = randomUUID();
    const timestamp = new Date().toISOString();

    const insertDispute = db.prepare(`
      INSERT INTO disputes (id, title, problem_statement, creator_nickname, status, deadline_at, created_at, updated_at)
      VALUES (@id, @title, @problemStatement, @creatorNickname, 'pending', @deadlineAt, @createdAt, @updatedAt)
    `);

    const insertOption = db.prepare(`
      INSERT INTO dispute_options (id, dispute_id, label, display_order)
      VALUES (@id, @disputeId, @label, @displayOrder)
    `);

    const insertAttachment = db.prepare(`
      INSERT INTO dispute_attachments (id, dispute_id, original_filename, storage_path, public_url, mime_type, file_size, width, height, created_at)
      VALUES (@id, @disputeId, @originalFilename, @storagePath, @url, @mimeType, @fileSize, @width, @height, @createdAt)
    `);

    const transaction = db.transaction(() => {
      insertDispute.run({
        id: disputeId,
        title: input.title,
        problemStatement: input.problemStatement,
        creatorNickname: input.creatorNickname,
        deadlineAt: input.deadlineAt,
        createdAt: timestamp,
        updatedAt: timestamp
      });

      input.options.forEach((label, displayOrder) => {
        insertOption.run({ id: randomUUID(), disputeId, label, displayOrder });
      });

      input.attachments.forEach((attachment) => {
        insertAttachment.run({
          ...attachment,
          disputeId,
          createdAt: timestamp
        });
      });
    });

    transaction();

    return getDisputeById(disputeId);
  }

  function addOpinion(input: {
    disputeId: string;
    optionId: string;
    nickname: string;
    opinionText: string;
  }) {
    const opinion = {
      id: randomUUID(),
      dispute_id: input.disputeId,
      option_id: input.optionId,
      nickname: input.nickname,
      opinion_text: input.opinionText,
      created_at: new Date().toISOString()
    };

    db.prepare(`
      INSERT INTO dispute_opinions (id, dispute_id, option_id, nickname, opinion_text, created_at)
      VALUES (@id, @dispute_id, @option_id, @nickname, @opinion_text, @created_at)
    `).run(opinion);

    return {
      id: opinion.id,
      optionId: opinion.option_id,
      nickname: opinion.nickname,
      opinionText: opinion.opinion_text,
      createdAt: opinion.created_at
    };
  }

  function listDisputes() {
    const rows = db
      .prepare(
        `
          SELECT
            d.id,
            d.title,
            d.problem_statement AS problemStatement,
            d.creator_nickname AS creatorNickname,
            d.status,
            d.deadline_at AS deadlineAt,
            d.created_at AS createdAt,
            COUNT(DISTINCT o.id) AS opinionCount,
            v.persona AS verdictPersona,
            v.reasoning_text AS verdictReasoning
          FROM disputes d
          LEFT JOIN dispute_opinions o ON o.dispute_id = d.id
          LEFT JOIN dispute_verdicts v ON v.dispute_id = d.id
          GROUP BY d.id
          ORDER BY
            CASE d.status
              WHEN 'pending' THEN 0
              WHEN 'judging' THEN 1
              WHEN 'judging_failed' THEN 2
              WHEN 'judged' THEN 3
              ELSE 4
            END,
            d.deadline_at ASC,
            d.created_at DESC
        `
      )
      .all() as Array<{
      id: string;
      title: string;
      problemStatement: string;
      creatorNickname: string;
      status: string;
      deadlineAt: string;
      createdAt: string;
      opinionCount: number | bigint;
      verdictPersona: string | null;
      verdictReasoning: string | null;
    }>;

    return {
      items: rows.map((row) => ({
        id: row.id,
        title: row.title,
        problemStatement: row.problemStatement,
        creatorNickname: row.creatorNickname,
        status: row.status,
        deadlineAt: row.deadlineAt,
        createdAt: row.createdAt,
        opinionCount: Number(row.opinionCount),
        verdictSummary: row.verdictReasoning
          ? {
              persona: row.verdictPersona,
              reasoning: row.verdictReasoning
            }
          : null
      }))
    };
  }

  function listDueDisputes(nowIso: string) {
    return db
      .prepare(
        `
          SELECT id
          FROM disputes
          WHERE status IN ('pending', 'judging_failed')
            AND deadline_at <= ?
          ORDER BY deadline_at ASC
        `
      )
      .all(nowIso) as DueDispute[];
  }

  function markAsJudging(disputeId: string) {
    const result = db
      .prepare(
        `
          UPDATE disputes
          SET status = 'judging', updated_at = @updatedAt
          WHERE id = @disputeId AND status IN ('pending', 'judging_failed')
        `
      )
      .run({
        disputeId,
        updatedAt: new Date().toISOString()
      });

    return result.changes > 0;
  }

  function saveVerdict(input: {
    disputeId: string;
    chosenOptionId: string;
    persona: string;
    reasoning: string;
    rawProviderResponse: string;
  }) {
    const judgedAt = new Date().toISOString();

    const transaction = db.transaction(() => {
      db.prepare(`
        INSERT INTO dispute_verdicts (id, dispute_id, chosen_option_id, persona, reasoning_text, raw_provider_response, judged_at)
        VALUES (@id, @disputeId, @chosenOptionId, @persona, @reasoning, @rawProviderResponse, @judgedAt)
      `).run({
        id: randomUUID(),
        disputeId: input.disputeId,
        chosenOptionId: input.chosenOptionId,
        persona: input.persona,
        reasoning: input.reasoning,
        rawProviderResponse: input.rawProviderResponse,
        judgedAt
      });

      db.prepare(`
        UPDATE disputes
        SET status = 'judged', updated_at = @updatedAt
        WHERE id = @disputeId
      `).run({
        disputeId: input.disputeId,
        updatedAt: judgedAt
      });
    });

    transaction();
  }

  function markJudgingFailed(disputeId: string, reason: string) {
    db.prepare(`
      UPDATE disputes
      SET status = 'judging_failed', updated_at = @updatedAt
      WHERE id = @disputeId
    `).run({
      disputeId,
      updatedAt: new Date().toISOString()
    });

    return reason;
  }

  return {
    createDispute,
    addOpinion,
    listDisputes,
    getDisputeById,
    listDueDisputes,
    markAsJudging,
    saveVerdict,
    markJudgingFailed
  };
}
