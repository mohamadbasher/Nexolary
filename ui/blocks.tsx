import Link from "next/link";
import type { ReactNode } from "react";
import { href, type Locale } from "@/lib/i18n";
import { absolute, jsonLd } from "@/lib/seo";
import type { QA } from "@/content/types";
import { IconArrow } from "./icons";

export type Crumb = { label: string; path?: string };

/** Inner-page hero with breadcrumbs and BreadcrumbList structured data. */
export function PageHero(p: { locale: Locale; crumbs: Crumb[]; eyebrow?: string; title: string; lead?: string; actions?: ReactNode; badge?: ReactNode }) {
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: p.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.path !== undefined ? { item: absolute(href(p.locale, c.path)) } : {}) })),
  };
  return (
    <section className="page-hero">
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
        <h1>{p.title}</h1>
        {p.lead && <p className="lead">{p.lead}</p>}
        {p.actions && <div className="actions">{p.actions}</div>}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
    </section>
  );
}

/** Section heading. `title` may be [plain, accent] — the accent renders in the brand gradient. */
export function SectionHead({ eyebrow, title, sub, id, center }: { eyebrow?: string; title: string | [string, string]; sub?: string; id?: string; center?: boolean }) {
  return (
    <div className={`section-head${center ? " center" : ""}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id}>{typeof title === "string" ? title : <>{title[0]} <span className="grad">{title[1]}</span></>}</h2>
      {sub && <p>{sub}</p>}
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

export function CtaBand(p: { title: string; text?: string; id?: string; primary: { label: string; href: string }; secondary?: { label: string; href: string }; children?: ReactNode }) {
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
      {p.children}
    </div>
  );
}

export function ArrowLink({ href: to, children }: { href: string; children: ReactNode }) {
  return <Link href={to} className="link-arrow">{children} <IconArrow size={18} /></Link>;
}
