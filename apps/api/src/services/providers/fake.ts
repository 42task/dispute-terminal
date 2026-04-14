import type { ProviderDisputeInput, ProviderVerdict, VerdictProvider } from "./base.js";

export class FakeVerdictProvider implements VerdictProvider {
  constructor(
    private readonly chosenOptionId?: string,
    private readonly reasoning = "马文认为先把最不荒谬的方案执行掉。"
  ) {}

  async generateVerdict(input: ProviderDisputeInput): Promise<ProviderVerdict> {
    return {
      chosenOptionId: this.chosenOptionId ?? input.options[0].id,
      reasoning: this.reasoning,
      raw: JSON.stringify({ persona: input.persona, reasoning: this.reasoning })
    };
  }
}
