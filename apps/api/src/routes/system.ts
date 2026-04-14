import { Router } from "express";
import { z } from "zod";
import type { createSystemSettingsRepository } from "../repositories/system-settings-repository.js";

const bootstrapSchema = z.object({
  apiKey: z.string().trim().min(1),
  baseUrl: z.string().trim().url(),
  model: z.string().trim().min(1)
});

type Repository = ReturnType<typeof createSystemSettingsRepository>;

export function createSystemRouter(repository: Repository) {
  const router = Router();

  router.get("/bootstrap", (_request, response) => {
    response.json(repository.getBootstrapStatus());
  });

  router.post("/bootstrap", (request, response) => {
    const parsed = bootstrapSchema.safeParse(request.body);

    if (!parsed.success) {
      response.status(400).json({
        message: "终端机还没校准好，别拿坏参数继续折磨它。",
        issues: parsed.error.flatten()
      });
      return;
    }

    const created = repository.createInitialSettings(parsed.data);

    if (!created) {
      response.status(409).json({
        message: "终端机已校准，不接受二次改线。"
      });
      return;
    }

    response.status(201).json(created);
  });

  return router;
}
