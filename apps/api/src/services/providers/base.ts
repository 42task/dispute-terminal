import type { RulingPersona } from "../persona.js";

export type ProviderAttachment = {
  mimeType: string;
  storagePath: string;
};

export type ProviderDisputeInput = {
  title: string;
  problemStatement: string;
  options: Array<{ id: string; label: string }>;
  opinions: Array<{ nickname: string; optionId: string; opinionText: string }>;
  attachments: ProviderAttachment[];
  persona: RulingPersona;
};

export type ProviderVerdict = {
  chosenOptionId: string;
  reasoning: string;
  raw: string;
};

export interface VerdictProvider {
  generateVerdict(input: ProviderDisputeInput): Promise<ProviderVerdict>;
}
