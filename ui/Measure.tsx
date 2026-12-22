"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";
import { HOME_SECTIONS, pageKeyOf, sourceOf } from "@/lib/events";

/**
 * Anonymous visit counting: one `page_view` per page, and one `section_view` the first time each
 * home-page section (marked with data-measure) reaches the middle of the screen. See lib/analytics.ts.
 */
export default function Measure() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const locale = document.documentElement.lang;
    const page = pageKeyOf(pathname);
    // Where the visit came from is only known for the first page; later pages are moves inside the site.
    const source = first.current ? sourceOf(document.referrer, location.hostname) : null;
    first.current = false;
    track("page_view", { page, locale, ...(source ? { source } : {}) });

    if (page !== "home" || !("IntersectionObserver" in window)) return;
    const allowed = new Set<string>(HOME_SECTIONS);
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const id = (e.target as HTMLElement).dataset.measure || "";
        if (!e.isIntersecting || seen.has(id) || !allowed.has(id)) continue;
        seen.add(id);
        io.unobserve(e.target);
        track("section_view", { section: id, locale, page });
      }
    }, { rootMargin: "-50% 0px -49% 0px", threshold: 0 }); // a thin line across the middle of the screen: works for sections of any height
    document.querySelectorAll<HTMLElement>("[data-measure]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
