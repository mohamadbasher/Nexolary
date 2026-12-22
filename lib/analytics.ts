"use client";

/**
 * First-party, consent-gated usage events. Nothing is sent unless the visitor
 * turned on "Anonymous usage statistics". No third-party pixels exist in this build.
 * Dimensions are allowlisted; free text, contact details and URLs are never sent.
 */
import { EVENT_NAMES, type EventName } from "./events";
export { EVENT_NAMES };

export type EventDims = {
  locale?: string; market?: string; serviceId?: string; industryId?: string; demoId?: string;
  campaign?: string; channel?: string; variant?: string;
};

const CONSENT_KEY = "nx_consent_v1";

export function hasAnalyticsConsent(): boolean {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return !!raw && JSON.parse(raw).analytics === true;
  } catch {
    return false;
  }
}

export function setAnalyticsConsent(on: boolean) {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: on, at: new Date().toISOString() }));
  } catch {
    /* storage blocked: consent simply stays off */
  }
}

function deviceClass(): string {
  const w = window.innerWidth;
  return w < 640 ? "phone" : w < 1024 ? "tablet" : "desktop";
}

export function track(name: EventName, dims: EventDims = {}) {
  if (!hasAnalyticsConsent()) return;
  const body = JSON.stringify({ name, eventId: crypto.randomUUID(), device: deviceClass(), ...dims });
  try {
    const ok = navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }));
    if (!ok) void fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
  } catch {
    /* never break the page for analytics */
  }
}
