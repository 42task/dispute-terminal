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

export function createDisputeRepository(db: Database.Database) {
  return {
    createDispute(input: CreateDisputeInput) {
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

        const options = input.options.map((label, displayOrder) => {
          const option = { id: randomUUID(), disputeId, label, displayOrder };
          insertOption.run(option);
          return option;
        });

        input.attachments.forEach((attachment) => {
          insertAttachment.run({
            ...attachment,
            disputeId,
            createdAt: timestamp
          });
        });

        return {
          id: disputeId,
          title: input.title,
          problemStatement: input.problemStatement,
          creatorNickname: input.creatorNickname,
          status: "pending",
          deadlineAt: input.deadlineAt,
          createdAt: timestamp,
          updatedAt: timestamp,
          options,
          attachments: input.attachments
        };
      });

      return transaction();
    }
  };
}
