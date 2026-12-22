"use client";

import Link from "next/link";
import { useState } from "react";
import { IconArrow } from "@/ui/icons";

export type AudienceItem = { slug: string; title: string; desc: string; h1: string; bottleneck: string; timeline: string[]; industryHref: string; contactHref: string };
type Labels = { announce: string; preview: string; industry: string; contact: string };

/** Industry switcher: pill tabs + one preview panel. The preview change is announced politely. */
export default function Audience({ items, labels }: { items: AudienceItem[]; labels: Labels }) {
  const [active, setActive] = useState(0);
  const cur = items[active];
  return (
    <div className="audience">
      <ul className="aud-tabs">
        {items.map((it, i) => (
          <li key={it.slug}>
            <button type="button" className="aud-tab" aria-pressed={active === i} aria-controls="aud-preview" onClick={() => setActive(i)}>
              {it.title}
            </button>
          </li>
        ))}
      </ul>
      <div className="aud-panel gcard" id="aud-preview">
        <div className="sr-only" aria-live="polite">{labels.announce.replace("{name}", cur.title)}</div>
        <div>
          <p className="eyebrow">{labels.preview}</p>
          <h3>{cur.h1}</h3>
          <p className="why">{cur.bottleneck}</p>
          <div className="acts">
            <Link href={cur.industryHref} className="btn btn-mint btn-sm">{labels.industry} <IconArrow className="arrow" size={16} /></Link>
            <Link href={cur.contactHref} className="btn btn-ghost-dark btn-sm">{labels.contact}</Link>
          </div>
        </div>
        <ol className="timeline">
          {cur.timeline.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </div>
    </div>
  );
}
