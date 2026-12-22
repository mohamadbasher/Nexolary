"use client";

import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ locale: string }>();
  const locale = isLocale(params?.locale) ? params.locale : DEFAULT_LOCALE;
  const d = getDict(locale);
  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", display: "grid", gap: 16, justifyItems: "center" }}>
        <h1 style={{ fontSize: "2rem" }}>{d.error.title}</h1>
        <p className="lead">{d.error.text}</p>
        <button type="button" className="btn btn-pine" onClick={reset}>{d.error.retry}</button>
      </div>
    </section>
  );
}
