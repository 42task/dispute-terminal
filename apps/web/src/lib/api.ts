import type { DisputeSummary } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

export async function listDisputes(): Promise<{ items: DisputeSummary[] }> {
  const response = await fetch(`${API_BASE}/api/disputes`);

  if (!response.ok) {
    throw new Error("Failed to load disputes.");
  }

  return response.json();
}
