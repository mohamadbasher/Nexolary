"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

/** Same rule as the enquiry form's context.src. */
const SRC_RE = /^[a-z0-9-]{1,40}$/;

/**
 * The main button on an ad landing page. It opens the enquiry form with the page's source (e.g. "start-apps"),
 * so each enquiry shows in the admin which landing page it came from. If the ad link adds its own ?src=
 * (e.g. /he/start/apps?src=meta), the two are joined ("start-apps-meta") so Meta and Google can be told apart.
 * Only short lowercase letters, digits and dashes are passed on; anything else is ignored.
 */
export default function StartCta({ href, src, className, children }: { href: string; src: string; className?: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        const extra = new URLSearchParams(window.location.search).get("src");
        if (!extra || !SRC_RE.test(extra)) return;
        const joined = `${src}-${extra}`.slice(0, 40).replace(/-+$/, "");
        if (!SRC_RE.test(joined)) return;
        e.preventDefault();
        router.push(href.replace(`src=${src}`, `src=${joined}`));
      }}
    >
      {children}
    </Link>
  );
}
