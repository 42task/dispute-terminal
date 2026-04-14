export type RulingPersona = "marvin" | "deep_thought";

export function pickPersona(
  random: () => number,
  deepThoughtProbability: number
): RulingPersona {
  return random() < deepThoughtProbability ? "deep_thought" : "marvin";
}

export function personaLabel(persona: RulingPersona) {
  return persona === "deep_thought" ? "深思" : "马文";
}
