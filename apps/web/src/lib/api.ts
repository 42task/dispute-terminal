import type { BootstrapStatus, DisputeDetail, DisputeSummary } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

export async function getBootstrapStatus(): Promise<BootstrapStatus> {
  const response = await fetch(`${API_BASE}/api/system/bootstrap`);

  if (!response.ok) {
    throw new Error("Failed to load bootstrap status.");
  }

  return response.json();
}

export async function saveBootstrapSettings(payload: {
  apiKey: string;
  baseUrl: string;
  model: string;
}): Promise<BootstrapStatus> {
  const response = await fetch(`${API_BASE}/api/system/bootstrap`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to save bootstrap settings.");
  }

  return response.json();
}

export async function listDisputes(): Promise<{ items: DisputeSummary[] }> {
  const response = await fetch(`${API_BASE}/api/disputes`);

  if (!response.ok) {
    throw new Error("Failed to load disputes.");
  }

  return response.json();
}

export async function getDispute(disputeId: string): Promise<DisputeDetail> {
  const response = await fetch(`${API_BASE}/api/disputes/${disputeId}`);

  if (!response.ok) {
    throw new Error("Failed to load dispute detail.");
  }

  return response.json();
}

export async function createDispute(payload: {
  creatorNickname: string;
  title: string;
  problemStatement: string;
  deadlineAt: string;
  options: string[];
  files: File[];
}) {
  const form = new FormData();
  form.set("creatorNickname", payload.creatorNickname);
  form.set("title", payload.title);
  form.set("problemStatement", payload.problemStatement);
  form.set("deadlineAt", payload.deadlineAt);
  form.set("optionsJson", JSON.stringify(payload.options));
  payload.files.forEach((file) => form.append("images", file));

  const response = await fetch(`${API_BASE}/api/disputes`, {
    method: "POST",
    body: form
  });

  if (!response.ok) {
    throw new Error("Failed to create dispute.");
  }

  return response.json();
}

export async function createOpinion(
  disputeId: string,
  payload: { nickname: string; optionId: string; opinionText: string }
) {
  const response = await fetch(`${API_BASE}/api/disputes/${disputeId}/opinions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to create opinion.");
  }

  return response.json();
}
