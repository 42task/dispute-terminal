import type { createDisputeRepository } from "../repositories/dispute-repository.js";
import type { VerdictProvider } from "./providers/base.js";
import { judgeDispute } from "./ruling-engine.js";

type Repository = ReturnType<typeof createDisputeRepository>;

type SchedulerDeps = {
  repository: Repository;
  provider: VerdictProvider;
  now: () => Date;
  random: () => number;
  deepThoughtProbability: number;
};

export async function runDueDisputesOnce(deps: SchedulerDeps) {
  const dueDisputes = deps.repository.listDueDisputes(deps.now().toISOString());

  for (const dispute of dueDisputes) {
    const locked = deps.repository.markAsJudging(dispute.id);

    if (!locked) {
      continue;
    }

    try {
      await judgeDispute(
        deps.repository,
        deps.provider,
        dispute.id,
        deps.random,
        deps.deepThoughtProbability
      );
    } catch (error) {
      deps.repository.markJudgingFailed(
        dispute.id,
        error instanceof Error ? error.message : "Unknown ruling error"
      );
    }
  }
}

export function startScheduler(deps: SchedulerDeps, intervalMs: number) {
  void runDueDisputesOnce(deps);

  const timer = setInterval(() => {
    void runDueDisputesOnce(deps);
  }, intervalMs);

  return () => clearInterval(timer);
}
