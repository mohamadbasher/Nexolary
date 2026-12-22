"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { href, type Locale } from "@/lib/i18n";
import type { Dict } from "@/content/types";
import { IconArrow, IconReset, IconUndo } from "@/ui/icons";

export type Step = { label: string; state: "done" | "current" | "todo" };

type Props = {
  demoId: string;
  locale: Locale;
  t: Dict["demo"];
  cta: string;
  service: string;
  steps: Step[];
  status: string | null;
  tone?: "ok" | "warn" | "bad" | null;
  done: boolean;
  canUndo: boolean;
  onUndo: () => void;
  onReset: () => void;
  perspective?: { label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void };
  children: ReactNode;
};

export default function DemoShell(p: Props) {
  const contact = href(p.locale, `/contact?service=${p.service}&demo=${p.demoId}`);
  return (
    <section className="demo-shell" aria-label={p.t.tryIt} data-demo={p.demoId}>
      <div className="demo-banner" role="note">
        <span>{p.t.notice}</span>
        <span className="did">{p.t.id}: {p.demoId}</span>
      </div>
      <div className="demo-toolbar">
        <div className="group">
          {p.perspective && (
            <div className="seg" role="group" aria-label={p.perspective.label}>
              {p.perspective.options.map((o) => (
                <button key={o.value} type="button" aria-pressed={p.perspective!.value === o.value} onClick={() => p.perspective!.onChange(o.value)}>
                  {o.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="group">
          <button type="button" className="btn btn-outline btn-sm" onClick={p.onUndo} disabled={!p.canUndo}>
            <IconUndo size={16} /> {p.t.back}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={p.onReset} data-testid="demo-reset">
            <IconReset size={16} /> {p.t.reset}
          </button>
        </div>
      </div>
      <div className="demo-body">
        <div className="demo-stage">
          <div aria-live="polite" role="status" className="sr-only">{p.status ?? ""}</div>
          {p.status && (
            <div className={`status-line ${p.tone ?? ""}`} data-testid="demo-status" key={p.status}>{p.status}</div>
          )}
          {p.children}
        </div>
        <aside className="demo-side">
          <div className="panel">
            <h3 style={{ fontSize: "0.9rem", marginBottom: 10 }}>{p.t.steps}</h3>
            <ol className="demo-steps">
              {p.steps.map((s, i) => (
                <li key={i} data-state={s.state} aria-current={s.state === "current" ? "step" : undefined}>
                  <span className="dot" aria-hidden="true" />
                  <span>{s.label}</span>
                </li>
              ))}
            </ol>
          </div>
          {p.done ? (
            <div className="demo-done" data-testid="demo-done">
              <strong>{p.t.done}</strong>
              <p>{p.t.doneText}</p>
              <Link href={contact} className="btn btn-mint">{p.cta} <IconArrow className="arrow" size={18} /></Link>
            </div>
          ) : (
            <Link href={contact} className="link-arrow">{p.cta} <IconArrow size={18} /></Link>
          )}
        </aside>
      </div>
    </section>
  );
}

/** Steps helper: index of the current step → states. */
export function stepsFrom(labels: string[], current: number, allDone = false): Step[] {
  return labels.map((label, i) => ({ label, state: allDone || i < current ? "done" : i === current ? "current" : "todo" }));
}
