import type { Category } from "./types";

export const CATEGORY_LABEL: Record<Category, string> = {
  orchestration: "Orchestration",
  "pr-flow": "Pull requests",
  review: "Review",
  design: "Design",
  qa: "QA",
  setup: "Project setup",
  ops: "Ops",
  content: "Content",
  meta: "Meta",
};

export const CATEGORY_BLURB: Record<Category, string> = {
  orchestration: "Splits the work and routes each phase to a model.",
  "pr-flow": "Takes a branch to merged, then deploys it.",
  review: "Several model families read the same work.",
  design: "Makes a page look designed, then proves it.",
  qa: "Checks what shipped actually works.",
  setup: "Starts a project wired up right, from one profile.",
  ops: "Keeps environments, secrets, releases and folders in order.",
  content: "Writes and formats what gets published.",
  meta: "Skills about skills.",
};

const HARNESS_LABEL: Record<string, string> = {
  "claude-code": "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  "t3-code": "T3 Code",
};

export function harnessLabel(h: string): string {
  return HARNESS_LABEL[h] ?? h;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
