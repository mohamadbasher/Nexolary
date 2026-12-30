"use client";

/**
 * First-party, anonymous visit counts. No cookies, no identifiers, no IP addresses, no third-party scripts.
 * OFF by default (owner's decision 2026-12-30, to match the privacy notice P09): nothing is counted until
 * the visitor turns it on in Privacy settings. Browsers that send Do Not Track or Global Privacy Control
 * are never counted.
 * Dimensions are allowlisted on the server; free text, contact details and URLs are never sent.
 */
import { EVENT_NAMES, type EventName } from "./events";
export { EVENT_NAMES };

export type EventDims = {
  locale?: string; market?: string; serviceId?: string; industryId?: string; demoId?: string;
  campaign?: string; channel?: string; variant?: string; page?: string; section?: string; source?: string;
};

const CONSENT_KEY = "nx_consent_v1";
/** Choices saved since counting became opt-in carry v: 2. An older "on" (from the on-by-default days) is not consent. */
const CONSENT_VERSION = 2;

/** The browser asked not to be tracked (Global Privacy Control or Do Not Track). */
export function browserOptedOut(): boolean {
  try {
    const n = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
    const w = window as Window & { doNotTrack?: string };
    return n.globalPrivacyControl === true || n.doNotTrack === "1" || w.doNotTrack === "1" || n.msDoNotTrack === "1";
  } catch {
    return false;
  }
}

/** The visitor's own choice in Privacy settings: true / false, or null when they never chose. */
function storedChoice(): boolean | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (typeof o.analytics !== "boolean") return null;
    if (o.analytics && o.v !== CONSENT_VERSION) return null;
    return o.analytics;
  } catch {
    return null;
  }
}

/** Whether anonymous counting is on for this visitor: only after they turned it on, and never with GPC/DNT. */
export function hasAnalyticsConsent(): boolean {
  if (browserOptedOut()) return false;
  return storedChoice() === true;
}

/** Saves the choice in this browser. Returns false when storage is blocked; counting then stays off. */
export function setAnalyticsConsent(on: boolean): boolean {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: on, v: CONSENT_VERSION, at: new Date().toISOString() }));
    return true;
  } catch {
    return false;
  }
}

function deviceClass(): string {
  const w = window.innerWidth;
  return w < 640 ? "phone" : w < 1024 ? "tablet" : "desktop";
}

export function track(name: EventName, dims: EventDims = {}) {
  if (!hasAnalyticsConsent()) return;
  const clean: Record<string, string> = { device: deviceClass() };
  for (const [k, v] of Object.entries(dims)) if (typeof v === "string" && v) clean[k] = v;
  const body = JSON.stringify({ name, dims: clean });
  try {
    const ok = navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }));
    if (!ok) void fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
  } catch {
    /* never break the page for analytics */
  }
}
