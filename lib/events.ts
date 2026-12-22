/** Allowlisted first-party event names (shared by the client tracker and the /api/events route). */
export const EVENT_NAMES = ["demo_start", "demo_complete", "brief_start", "contact_click"] as const;
export type EventName = (typeof EVENT_NAMES)[number];
