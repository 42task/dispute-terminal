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

export type DisputeDetail = {
  id: string;
  title: string;
  status: "pending" | "judging" | "judging_failed" | "judged";
  creatorNickname: string;
  problemStatement: string;
  deadlineAt: string;
  attachments: Array<{
    id: string;
    originalFilename: string;
    url: string;
    mimeType: string;
  }>;
  options: Array<{ id: string; label: string }>;
  opinions: Array<{
    id: string;
    optionId: string;
    nickname: string;
    opinionText: string;
    createdAt: string;
  }>;
  verdict: null | {
    chosenOptionId: string;
    persona: "marvin" | "deep_thought";
    reasoning: string;
    judgedAt: string;
  };
};

export type BootstrapStatus =
  | {
      configured: false;
    }
  | {
      configured: true;
      providerType: string;
      baseUrl: string;
      model: string;
    };
