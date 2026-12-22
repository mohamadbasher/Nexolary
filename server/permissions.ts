import type { Role, Stage } from "./schema";

export type Action =
  | "leads.view" | "leads.viewAll" | "leads.edit" | "leads.assign" | "outbox.view" | "outbox.retry"
  | "insights.view" | "content.draft" | "content.approve" | "team.manage" | "security.self";

const MATRIX: Record<Role, Action[]> = {
  owner: ["leads.view", "leads.viewAll", "leads.edit", "leads.assign", "outbox.view", "outbox.retry", "insights.view", "content.draft", "content.approve", "team.manage", "security.self"],
  sales: ["leads.view", "leads.edit", "security.self"],
  editor: ["content.draft", "security.self"],
  analyst: ["insights.view", "security.self"],
};

export function can(role: Role, action: Action): boolean {
  return MATRIX[role].includes(action);
}

/** Sales see and edit only leads assigned to them; the owner sees all. */
export function canSeeLead(role: Role, userId: string, assignee: string | null): boolean {
  if (can(role, "leads.viewAll")) return true;
  return can(role, "leads.view") && assignee === userId;
}

export const STAGES: Stage[] = ["new", "contacted", "qualified", "meeting", "proposal_sent", "won", "lost"];

const NEXT: Record<Stage, Stage[]> = {
  new: ["contacted", "lost"],
  contacted: ["qualified", "lost"],
  qualified: ["meeting", "proposal_sent", "lost"],
  meeting: ["proposal_sent", "lost"],
  proposal_sent: ["won", "lost"],
  won: [],
  lost: ["contacted"],
};

export function allowedTransitions(from: Stage, role: Role): Stage[] {
  // Reopening a closed lead is an owner decision.
  return from === "lost" && role !== "owner" ? [] : NEXT[from];
}

/** Moving to lost or reopening needs a reason; won needs a proof reference (e.g. accepted proposal). */
export function transitionNeeds(from: Stage, to: Stage): "reason" | "proof" | null {
  if (to === "lost" || from === "lost") return "reason";
  if (to === "won") return "proof";
  return null;
}

/** Analyst views: counts under this threshold are shown as "<5". */
export const SMALL_CELL = 5;
export function suppress(n: number): string {
  return n > 0 && n < SMALL_CELL ? `<${SMALL_CELL}` : String(n);
}
