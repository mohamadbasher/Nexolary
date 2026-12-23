import type { Locale } from "@/lib/i18n";
import type { Dict } from "@/content/types";

export type DemoViewProps = { locale: Locale; t: Dict["demo"]; cta: string; service: string };

const BAD = new Set([
  "already_submitted", "below_minimum", "check_first", "resolve_first", "no_draft", "already_sent", "item_unavailable", "fix_basket",
  "empty_basket", "duplicate_confirm", "choose_first", "sold_out", "nothing_to_cancel", "already_created", "wrong_role", "not_draft",
  "nothing_to_approve", "self_approval_blocked", "not_approved", "duplicate_receipt", "over_receipt", "nothing_to_close",
  "duplicate_event", "owner_first", "schedule_first", "past_time", "choose_slot", "already_booked", "slot_taken", "already_waiting",
  "already_dispatched", "not_dispatched", "start_first", "nothing_to_submit", "evidence_needed", "report_already_saved",
  "review_first", "cannot_close_missing_part", "already_reserved",
]);
const WARN = new Set([
  "quantity_short", "staff_check", "item_off", "reschedule_needed", "part_missing", "offline", "saved_offline", "escalated",
  "store_switched", "waitlisted", "clock_advanced", "customer_switched",
]);

export function toneOf(code: string | null): "ok" | "warn" | "bad" | null {
  if (!code) return null;
  if (BAD.has(code)) return "bad";
  if (WARN.has(code)) return "warn";
  return "ok";
}

/** Looks up `n_<code>` in a demo's string table. */
export function noticeOf(table: Record<string, string>, code: string | null): string | null {
  if (!code) return null;
  return table[`n_${code}`] ?? null;
}

/** List separator: Arabic uses its own comma. */
export function listSep(locale: Locale): string {
  return locale === "ar" ? "، " : ", ";
}

export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** "Reports received: {n}" → "Reports received" (for use as a label). */
export function labelOf(s: string): string {
  return s.replace(/\{\w+\}/g, "").replace(/[:：]\s*$/, "").trim();
}
