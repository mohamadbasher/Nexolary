"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { browserOptedOut, hasAnalyticsConsent, setAnalyticsConsent } from "@/lib/analytics";
import type { Dict } from "@/content/types";

/**
 * Privacy settings (footer button; the privacy notice opens the same dialog). Visit counting is off until the
 * visitor turns it on. A GPC/DNT signal keeps it off and the switch disabled. Texts follow the owner's legal
 * package (U11–U15, U17–U20).
 */
export default function ConsentButton({ t, label, storageHref }: { t: Dict["consent"]; label: string; storageHref: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [on, setOn] = useState(false);
  const [signal, setSignal] = useState(false);
  const [status, setStatus] = useState<"" | "saved" | "failed">("");

  const save = (value: boolean) => setStatus(setAnalyticsConsent(value) ? "saved" : "failed");

  return (
    <>
      <button
        type="button"
        className="linklike"
        data-consent-open=""
        onClick={() => { setSignal(browserOptedOut()); setOn(hasAnalyticsConsent()); setStatus(""); ref.current?.showModal(); }}
      >
        {label}
      </button>
      <dialog ref={ref} className="modal" aria-labelledby="consent-title">
        <form className="inner" onSubmit={(e) => { e.preventDefault(); save(on && !signal); }}>
          <h2 id="consent-title" style={{ fontSize: "1.3rem" }}>{t.title}</h2>
          <p className="muted">{t.text}</p>
          {signal && <p className="hint" role="note">{t.signal}</p>}
          <label className="check">
            <input type="checkbox" checked={on} disabled={signal} onChange={(e) => { setOn(e.target.checked); setStatus(""); }} />
            <span><strong>{t.analytics}</strong><br /><span className="hint">{t.analyticsHint}</span></span>
          </label>
          <p className="hint"><Link href={storageHref} onClick={() => ref.current?.close()}>{t.storage}</Link></p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <button className="btn btn-pine" type="submit">{t.save}</button>
            <button className="btn btn-outline" type="button" onClick={() => { setOn(false); save(false); }}>{t.decline}</button>
            <button className="linklike" type="button" onClick={() => ref.current?.close()}>{t.close}</button>
          </div>
          <p role="status" className="hint">{status === "saved" ? t.saved : status === "failed" ? t.failed : ""}</p>
        </form>
      </dialog>
    </>
  );
}
