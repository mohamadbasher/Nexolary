"use client";

import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { fieldCustomerSummary, fieldInit, fieldReducer, type FieldView } from "../machines";
import { demoStrings } from "../strings";
import { fill, labelOf, noticeOf, toneOf, type DemoViewProps } from "./common";

export default function FieldDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).field;
  const { state: s, dispatch, undo, reset, canUndo } = useDemo(fieldReducer, fieldInit, { demoId: "field", locale });
  const idx: Record<string, number> = { new: 0, dispatched: 1, in_progress: s.partMissing ? 3 : 1, pending_sync: 3, pending_review: 4, return_scheduled: 5, closed: 5 };
  const current = s.status === "in_progress" && s.evidence.length && !s.partMissing ? 2 : idx[s.status] ?? 0;
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4, S.s5], current, s.done);
  const summary = fieldCustomerSummary(s);
  const statusChip = s.status === "closed" || s.status === "return_scheduled" ? "chip-ok" : s.status === "pending_sync" ? "chip-warn" : "chip-info";

  return (
    <DemoShell
      demoId="field" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, s.notice)} tone={toneOf(s.notice)} done={s.done} canUndo={canUndo} onUndo={undo} onReset={reset}
      perspective={{
        label: S.view, value: s.view, onChange: (v) => dispatch({ type: "setView", view: v as FieldView }),
        options: (["dispatcher", "technician", "supervisor", "customer"] as FieldView[]).map((v) => ({ value: v, label: S[v] })),
      }}
    >
      <div className="panel">
        <div className="panel-head">
          <h3>{S.job}</h3>
          <span className={`chip ${statusChip}`}>{S[s.status]}</span>
        </div>
        <p className="hint">{S.noDevice}</p>
      </div>

      {s.view === "dispatcher" && (
        <div className="panel op">
          <dl className="kv">
            <dt>{S.status}</dt><dd>{S[s.status]}</dd>
            <dt>{S.technician}</dt><dd>{s.tech ? S.tech : "—"}</dd>
          </dl>
          <button type="button" className="btn btn-pine" style={{ marginTop: 14 }} onClick={() => dispatch({ type: "dispatch", tech: "sami" })}>{fill(S.dispatch, { name: S.tech })}</button>
          {s.status === "dispatched" && (
            <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 14, marginInlineStart: 8 }} onClick={() => dispatch({ type: "setView", view: "technician" })}>{S.technician} →</button>
          )}
        </div>
      )}

      {s.view === "technician" && (
        <div className="phone" aria-label={S.technician}>
          <div className="notch" aria-hidden="true" />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <strong style={{ fontSize: "0.95rem" }}>J-21</strong>
            <span className={`chip ${s.online ? "chip-ok" : "chip-bad"}`}>{s.online ? S.online : S.offline}</span>
          </div>
          {s.status === "dispatched" && <button type="button" className="btn btn-pine btn-block" onClick={() => dispatch({ type: "start" })}>{S.start}</button>}
          {s.status === "new" && <p className="muted">{S.n_not_dispatched}</p>}
          {(s.status === "in_progress" || s.status === "pending_sync") && (
            <>
              <p className="hint">{S.evidence}</p>
              {(["ev1", "ev2"] as const).map((e) => (
                <button key={e} type="button" className="option" aria-pressed={s.evidence.includes(e)} onClick={() => dispatch({ type: "addEvidence", id: e })}>
                  <span>{S[e]}</span>{s.evidence.includes(e) && <span className="chip chip-ok">✓</span>}
                </button>
              ))}
              <button type="button" className="option" aria-pressed={s.partMissing} onClick={() => dispatch({ type: "markPartMissing" })}>
                <span>{S.partMissing}</span>{s.partMissing && <span className="chip chip-warn">!</span>}
              </button>
              <button type="button" className="btn btn-pine btn-block" onClick={() => dispatch({ type: "submitReport" })}>{S.submit}</button>
            </>
          )}
          {s.queued.length > 0 && <p className="chip chip-warn" style={{ justifySelf: "start", whiteSpace: "normal" }}>{S.queued}</p>}
          {(s.status === "pending_review" || s.status === "return_scheduled" || s.status === "closed") && <p className="chip chip-ok" style={{ justifySelf: "start" }}>{S[s.status]}</p>}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "toggleOnline" })}>{s.online ? S.goOffline : S.goOnline}</button>
        </div>
      )}

      {s.view === "supervisor" && (
        <div className="panel op">
          <dl className="kv">
            <dt>{S.status}</dt><dd>{S[s.status]}</dd>
            <dt>{S.evidence}</dt><dd className="num">{s.evidence.length}</dd>
            <dt>{S.parts}</dt><dd>{s.partMissing ? S.partBad : S.partOk}</dd>
            <dt>{S.internal}</dt><dd>{s.internalNote ? S.noteText : "—"}</dd>
            <dt>{labelOf(S.synced)}</dt><dd className="num">{s.synced.length}</dd>
          </dl>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <button type="button" className="btn btn-pine btn-sm" onClick={() => dispatch({ type: "scheduleReturn" })}>{S.scheduleReturn}</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "close" })}>{S.close}</button>
          </div>
        </div>
      )}

      {s.view === "customer" && (
        <div className="panel" data-testid="field-customer">
          <dl className="kv">
            <dt>{S.status}</dt>
            <dd>{summary.status === "second_visit" ? S.c_second_visit : summary.status === "completed" ? S.c_completed : S.c_in_progress}</dd>
            <dt>{labelOf(S.photos)}</dt><dd className="num">{summary.evidenceCount}</dd>
          </dl>
        </div>
      )}
    </DemoShell>
  );
}
