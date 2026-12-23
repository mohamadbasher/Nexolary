"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";

export default function NotFound() {
  const params = useParams<{ locale: string }>();
  const locale = isLocale(params?.locale) ? params.locale : DEFAULT_LOCALE;
  const d = getDict(locale);
  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", display: "grid", gap: 16, justifyItems: "center", paddingBlock: 48 }}>
        <p className="num" style={{ fontSize: "4rem", fontWeight: 800, color: "var(--pine)", lineHeight: 1 }} aria-hidden="true">404</p>
        <h1 style={{ fontSize: "2rem" }}>{d.notFound.title}</h1>
        <p className="lead">{d.notFound.text}</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href={href(locale)} className="btn btn-pine">{d.notFound.home}</Link>
          <Link href={href(locale, "/services")} className="btn btn-outline">{d.cta.allServices}</Link>
          {DEMOS_VISIBLE && <Link href={href(locale, "/demos")} className="btn btn-outline">{d.cta.allDemos}</Link>}
        </div>
      </div>
    </section>
  );
}
