import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import type { createDisputeRepository } from "../repositories/dispute-repository.js";
import type { createAttachmentStorage } from "../services/attachment-storage.js";

const createDisputeSchema = z.object({
  creatorNickname: z.string().trim().min(1),
  title: z.string().trim().min(1),
  problemStatement: z.string().trim().min(1),
  deadlineAt: z.string().datetime(),
  optionsJson: z.string().min(1)
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 6,
    fileSize: 8 * 1024 * 1024
  }
});

type Repository = ReturnType<typeof createDisputeRepository>;
type Storage = ReturnType<typeof createAttachmentStorage>;

export function createDisputesRouter(repository: Repository, storage: Storage) {
  const router = Router();

  router.post("/", upload.array("images", 6), (request, response) => {
    const parsed = createDisputeSchema.safeParse(request.body);

    if (!parsed.success) {
      response.status(400).json({
        message: "别急，连表格都没填明白，宇宙也帮不了你。",
        issues: parsed.error.flatten()
      });
      return;
    }

    const options = z
      .array(z.string().trim().min(1))
      .min(2)
      .max(4)
      .parse(JSON.parse(parsed.data.optionsJson));
    const attachments = storage.persist((request.files as Express.Multer.File[]) ?? []);

    const created = repository.createDispute({
      creatorNickname: parsed.data.creatorNickname,
      title: parsed.data.title,
      problemStatement: parsed.data.problemStatement,
      deadlineAt: parsed.data.deadlineAt,
      options,
      attachments
    });

    response.status(201).json(created);
  });

  return router;
}
