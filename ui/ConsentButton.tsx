"use client";

import { useRef, useState } from "react";
import { hasAnalyticsConsent, setAnalyticsConsent } from "@/lib/analytics";
import type { Dict } from "@/content/types";

export default function ConsentButton({ t, label }: { t: Dict["consent"]; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [on, setOn] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <>
      <button type="button" className="linklike" onClick={() => { setOn(hasAnalyticsConsent()); setSaved(false); ref.current?.showModal(); }}>
        {label}
      </button>
      <dialog ref={ref} className="modal" aria-labelledby="consent-title">
        <form method="dialog" className="inner" onSubmit={() => { setAnalyticsConsent(on); setSaved(true); }}>
          <h2 id="consent-title" style={{ fontSize: "1.3rem" }}>{t.title}</h2>
          <p className="muted">{t.text}</p>
          <label className="check">
            <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} />
            <span><strong>{t.analytics}</strong><br /><span className="hint">{t.analyticsHint}</span></span>
          </label>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button className="btn btn-pine" type="submit">{t.save}</button>
            <span role="status" className="hint">{saved ? t.saved : ""}</span>
          </div>
        </form>
      </dialog>
    </>
  );
}
