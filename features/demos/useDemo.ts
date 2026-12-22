"use client";

import { useCallback, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import type { Base } from "./machines";

/**
 * Holds a demo run in memory only (never storage, never network). Undo walks
 * back through states; reset starts a new run. demo_start fires on the first
 * real change and demo_complete once per completed run (consent-gated).
 */
export function useDemo<S extends Base, A extends { type: string }>(
  reducer: (s: S, a: A) => S, init: () => S, meta: { demoId: string; locale: string },
) {
  const [history, setHistory] = useState<S[]>(() => [init()]);
  const started = useRef(false);
  const completed = useRef(false);
  const state = history[history.length - 1];

  const dispatch = useCallback((a: A) => {
    setHistory((h) => {
      const cur = h[h.length - 1];
      const next = reducer(cur, a);
      if (next === cur) return h;
      if (!started.current) { started.current = true; track("demo_start", { demoId: meta.demoId, locale: meta.locale }); }
      if (next.done && !completed.current) { completed.current = true; track("demo_complete", { demoId: meta.demoId, locale: meta.locale }); }
      return [...h, next];
    });
  }, [reducer, meta.demoId, meta.locale]);

  const undo = useCallback(() => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h)), []);
  const reset = useCallback(() => {
    started.current = false;
    completed.current = false;
    setHistory([init()]);
  }, [init]);

  return { state, dispatch, undo, reset, canUndo: history.length > 1 };
}
