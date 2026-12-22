"use client";

import { useEffect } from "react";

/** Elements that get a light following the mouse (see `.gcard` in site.css). */
const SPOT = ".gcard, .fx-faq .faq details";

/**
 * One pointer listener for the page: feeds the hovered glow card the pointer position
 * (--mx / --my) so CSS can draw a soft light that follows the mouse. Renders nothing.
 */
export default function SpotlightRoot() {
  useEffect(() => {
    let raf = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      const e = last;
      if (!e) return;
      const card = (e.target as Element | null)?.closest?.<HTMLElement>(SPOT);
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => { document.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
