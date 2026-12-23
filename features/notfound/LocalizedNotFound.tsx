"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Copy = { title: string; text: string; home: string; services: string; demos?: string };

/** Picks the language from the URL (/ar, /he, /en; anything else is Hebrew like the site default). */
export default function LocalizedNotFound({ copy }: { copy: Record<"ar" | "he" | "en", Copy> }) {
  const [loc, setLoc] = useState<"ar" | "he" | "en">("he");
  useEffect(() => {
    const seg = window.location.pathname.split("/")[1];
    const l = seg === "ar" || seg === "en" ? seg : "he";
    document.documentElement.lang = l;
    document.documentElement.dir = l === "en" ? "ltr" : "rtl";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is only known in the browser
    setLoc(l);
  }, []);
  const c = copy[loc];
  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", display: "grid", gap: 16, justifyItems: "center", paddingBlock: 48 }}>
        <p className="num" style={{ fontSize: "4rem", fontWeight: 800, color: "var(--pine)", lineHeight: 1 }} aria-hidden="true">404</p>
        <h1 style={{ fontSize: "2rem" }}>{c.title}</h1>
        <p className="lead">{c.text}</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href={`/${loc}`} className="btn btn-pine">{c.home}</Link>
          <Link href={`/${loc}/services`} className="btn btn-outline">{c.services}</Link>
          {c.demos && <Link href={`/${loc}/demos`} className="btn btn-outline">{c.demos}</Link>}
        </div>
      </div>
    </section>
  );
}
