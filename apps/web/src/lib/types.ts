export type DisputeSummary = {
  id: string;
  title: string;
  status: "pending" | "judging" | "judging_failed" | "judged";
  deadlineAt: string;
  opinionCount: number;
  verdictSummary: null | {
    persona: "marvin" | "deep_thought";
    reasoning: string;
  };
};
