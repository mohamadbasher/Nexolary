"use client";

import { useState } from "react";
import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { b2bInit, b2bReducer, type StoreId } from "../machines";
import { demoStrings } from "../strings";
import { fill, noticeOf, toneOf, type DemoViewProps } from "./common";
import { pluralOf } from "@/lib/plural";

export default function B2BDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).b2b;
  const { state, dispatch, undo, reset, canUndo } = useDemo(b2bReducer, b2bInit, { demoId: "b2b", locale });
  const [view, setView] = useState<"visitor" | "operator">("visitor");
  const d = state.drafts[state.store];
  const label = (sku: string) => (S as Record<string, string>)[sku] ?? sku;
  const phaseIdx: Record<string, number> = { idle: 1, draft: 2, short: 3, checked: 4, submitted: 5 };
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4, S.s5], phaseIdx[state.phase] ?? 1, state.done);
  const editable = d && !d.submitted;

  return (
    <DemoShell
      demoId="b2b" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, state.notice)} tone={toneOf(state.notice)} done={state.done}
      canUndo={canUndo} onUndo={undo} onReset={() => { reset(); setView("visitor"); }}
      perspective={{ label: t.status, value: view, onChange: (v) => setView(v as "visitor" | "operator"), options: [{ value: "visitor", label: S.visitor }, { value: "operator", label: S.operator }] }}
    >
      <div className="panel">
        <div className="panel-head">
          <h3>{S.storeLabel}</h3>
          <div className="store-switch" role="group" aria-label={S.storeLabel}>
            {(["north", "harbour"] as StoreId[]).map((id) => (
              <button key={id} type="button" className="btn btn-outline btn-sm" aria-pressed={state.store === id} onClick={() => dispatch({ type: "switchStore", store: id })}>
                {S[id]}
              </button>
            ))}
          </div>
        </div>
        <dl className="kv">
          <dt>{S.terms}</dt><dd>{state.store === "north" ? S.termsNorth : S.termsHarbour}</dd>
        </dl>
      </div>

      {view === "visitor" ? (
        <div className="panel">
          {!d ? (
            <div className="stack">
              <p className="muted">{S.noDraft}</p>
              <button type="button" className="btn btn-pine" onClick={() => dispatch({ type: "reorder" })}>{S.reorder}</button>
            </div>
          ) : (
            <div className="stack">
              <table className="dtable">
                <thead><tr><th scope="col">{S.item}</th><th scope="col">{S.requested}</th><th scope="col">{S.available}</th><th scope="col"><span className="sr-only">{t.status}</span></th></tr></thead>
                <tbody>
                  {d.lines.map((l) => {
                    const short = l.available !== null && l.available < l.requested;
                    return (
                      <tr key={l.sku}>
                        <th scope="row" style={{ fontWeight: 600, textAlign: "start" }}>{label(l.sku)}</th>
                        <td>
                          {editable && l.resolution === "none" ? (
                            <span className="qty">
                              <button type="button" aria-label={`${label(l.sku)} −`} onClick={() => dispatch({ type: "setQty", sku: l.sku, qty: l.requested - 1 })}>−</button>
                              <output className="num" aria-live="polite">{l.requested}</output>
                              <button type="button" aria-label={`${label(l.sku)} +`} onClick={() => dispatch({ type: "setQty", sku: l.sku, qty: l.requested + 1 })}>+</button>
                            </span>
                          ) : <span className="num">{l.requested}</span>}
                        </td>
                        <td>
                          {l.available === null ? <span className="muted">—</span> : (
                            <span className={`chip ${short ? "chip-warn" : "chip-ok"}`}>
                              <span className="num">{short ? fill(S.shortOf, { a: l.available, r: l.requested }) : l.available}</span>
                            </span>
                          )}
                        </td>
                        <td>
                          {l.resolution === "accepted" && <span className="chip chip-ok">{S.accepted}</span>}
                          {l.resolution === "staff" && <span className="chip chip-info">{S.staffCheck}</span>}
                          {short && l.resolution === "none" && editable && (
                            <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
                              <button type="button" className="btn btn-pine btn-sm" onClick={() => dispatch({ type: "accept", sku: l.sku })}>{fill(S.accept, { n: l.available ?? 0 })}</button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "askStaff", sku: l.sku })}>{S.askStaff}</button>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: "reorder" })}>{S.reorder}</button>
                <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: "check" })} disabled={!editable}>{S.check}</button>
                <button type="button" className="btn btn-pine" onClick={() => dispatch({ type: "submit" })}>{S.submit}</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="panel op">
          <div className="panel-head"><h3>{S.queue}</h3><span className="chip chip-info">{S[state.store]}</span></div>
          <p><strong className="num">{pluralOf(locale, S, "pending", state.pending[state.store])}</strong></p>
          {d?.submitted && (
            <ul className="option-list" style={{ marginTop: 12 }}>
              {d.lines.map((l) => (
                <li key={l.sku} className="option" style={{ cursor: "default" }}>
                  <span>{label(l.sku)}</span>
                  <span className="num">{l.requested}{l.resolution === "staff" ? ` · ${S.staffCheck}` : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </DemoShell>
  );
}
