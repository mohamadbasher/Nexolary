"use client";

import { useSyncExternalStore } from "react";
import { MARKET_COOKIE, isMarket, type Market } from "@/content/markets";

/** Market is a functional preference (no tracking). Stored in a first-party cookie. */
export function readMarket(): Market | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${MARKET_COOKIE}=([A-Z]+)`));
  return m && isMarket(m[1]) ? m[1] : null;
}

export function writeMarket(m: Market) {
  document.cookie = `${MARKET_COOKIE}=${m}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  window.dispatchEvent(new CustomEvent("nx:market", { detail: m }));
}

function subscribe(cb: () => void) {
  window.addEventListener("nx:market", cb);
  return () => window.removeEventListener("nx:market", cb);
}

/** Current market from the cookie; null on the server and until the visitor picks one. */
export function useMarket(): Market | null {
  return useSyncExternalStore(subscribe, readMarket, () => null);
}

/** Context identifiers that may travel between pages and languages (never form data). */
export const CARRY_PARAMS = ["service", "demo", "industry", "src"] as const;

export function carryQuery(search: string): string {
  const inP = new URLSearchParams(search);
  const out = new URLSearchParams();
  for (const k of CARRY_PARAMS) {
    const v = inP.get(k);
    if (v && /^[a-z0-9-]{1,40}$/.test(v)) out.set(k, v);
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}
