import Link from "next/link";
import type { ReactNode } from "react";
import { href, type Locale } from "@/lib/i18n";
import { absolute, jsonLd } from "@/lib/seo";
import type { QA } from "@/content/types";
import { IconArrow, IconClock } from "./icons";

export type Crumb = { label: string; path?: string };

/** Soft lights and a faint drifting grid behind a hero (decorative; motion stops with reduced motion). */
export function HeroFx({ variant = "page" }: { variant?: "home" | "page" }) {
  return (
    <div className={`hero-fx ${variant === "page" ? "page-fx" : ""}`} aria-hidden="true">
      <div className="hero-grid-wrap"><span className="hero-grid-plane fine" />{variant === "home" && <span className="hero-grid-plane coarse" />}</div>
      <span className="ambient a1" />
      <span className="ambient a2" />
      {variant === "home" && <span className="ambient a3" />}
    </div>
  );
}

/** Inner-page hero with breadcrumbs and BreadcrumbList structured data. */
/** gradTitle: the title in the brand gradient (violet → cyan), like the home headline. */
export function PageHero(p: { locale: Locale; crumbs: Crumb[]; eyebrow?: string; title: string; lead?: string; actions?: ReactNode; badge?: ReactNode; gradTitle?: boolean }) {
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: p.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.path !== undefined ? { item: absolute(href(p.locale, c.path)) } : {}) })),
  };
  return (
    <section className="page-hero">
      <HeroFx />
      <div className="container">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            {p.crumbs.map((c, i) => (
              <li key={i}>
                {c.path !== undefined && i < p.crumbs.length - 1 ? <Link href={href(p.locale, c.path)}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {p.badge}
        {p.eyebrow && <p className="eyebrow">{p.eyebrow}</p>}
        <h1>{p.gradTitle ? <span className="grad">{p.title}</span> : p.title}</h1>
        {p.lead && <p className="lead">{p.lead}</p>}
        {p.actions && <div className="actions">{p.actions}</div>}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
    </section>
  );
}

/** Section heading. `title` may be [first, second] (kept as two parts for the copy; both render plain — the brand gradient is reserved for the home hero). */
export function SectionHead({ eyebrow, title, sub, id, center, children }: { eyebrow?: string; title: string | [string, string]; sub?: string; id?: string; center?: boolean; children?: ReactNode }) {
  return (
    <div className={`section-head${center ? " center" : ""}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id}>{typeof title === "string" ? title : `${title[0]} ${title[1]}`}</h2>
      {sub && <p>{sub}</p>}
      {children}
    </div>
  );
}

export function Faq({ items }: { items: QA[] }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={i}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Numbered steps on one line (desktop) or down the side (phones). No boxes. */
export function Timeline({ steps }: { steps: { t: string; d: string }[] }) {
  return (
    <ol className="tline" style={{ ["--n" as string]: steps.length }}>
      {steps.map((s, i) => (
        <li key={s.t} className="reveal">
          <span className="tl-node num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <div className="tl-body">
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Small "we reply within one business day" line. */
export function ReplyNote({ text, className = "" }: { text: string; className?: string }) {
  return <p className={`reply-note ${className}`}><IconClock size={17} /> {text}</p>;
}

export function CtaBand(p: { title: string; text?: string; id?: string; note?: string; primary: { label: string; href: string }; secondary?: { label: string; href: string }; children?: ReactNode }) {
  return (
    <div className="cta-band">
      <div>
        <h2 id={p.id}>{p.title}</h2>
        {p.text && <p>{p.text}</p>}
      </div>
      <div className="actions">
        <Link href={p.primary.href} className="btn btn-mint">{p.primary.label} <IconArrow className="arrow" size={18} /></Link>
        {p.secondary && <Link href={p.secondary.href} className="btn btn-ghost-dark">{p.secondary.label}</Link>}
      </div>
      {p.note && <ReplyNote text={p.note} />}
      {p.children}
    </div>
  );
}

export function ArrowLink({ href: to, children }: { href: string; children: ReactNode }) {
  return <Link href={to} className="link-arrow">{children} <IconArrow size={18} /></Link>;
}
