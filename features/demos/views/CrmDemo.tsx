"use client";

import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { crmFlags, crmInit, crmReducer, type CrmStage } from "../machines";
import { demoStrings } from "../strings";
import { fill, noticeOf, toneOf, type DemoViewProps } from "./common";

export default function CrmDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).crm;
  const { state: s, dispatch, undo, reset, canUndo } = useDemo(crmReducer, crmInit, { demoId: "crm", locale });
  const l = s.lead;
  const flags = crmFlags(s);
  const current = !l ? 0 : !l.owner ? 1 : !l.followUp ? 2 : l.stage === "contacted" ? 4 : 3;
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4], current, s.done);
  const owner = l?.owner === "noor" ? S.noor : l?.owner === "dan" ? S.dan : null;

  return (
    <DemoShell
      demoId="crm" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, s.notice)} tone={toneOf(s.notice)} done={s.done} canUndo={canUndo} onUndo={undo} onReset={reset}
    >
      <div className="panel">
        <div className="panel-head">
          <h3>{S.enquiry}</h3>
          <span className="chip chip-plain num">{fill(S.records, { n: s.createdCount })}</span>
        </div>
        <p className="hint">{S.from}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          {!l ? (
            <button type="button" className="btn btn-pine" onClick={() => dispatch({ type: "ingest", eventKey: "evt-104" })}>{S.ingest}</button>
          ) : (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "ingest", eventKey: "evt-104" })}>{S.ingestAgain}</button>
          )}
        </div>
        {l && (
          <div className="row-2" style={{ marginTop: 16 }}>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="hint" style={{ marginBottom: 6 }}>{S.owner}</legend>
              <div className="seg" role="group" aria-label={S.owner}>
                {(["noor", "dan"] as const).map((o) => (
                  <button key={o} type="button" aria-pressed={l.owner === o} onClick={() => dispatch({ type: "assign", owner: o })}>{S[o]}</button>
                ))}
              </div>
            </fieldset>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="hint" style={{ marginBottom: 6 }}>{S.followUp}</legend>
              <div className="seg" role="group" aria-label={S.followUp}>
                {(["tomorrow", "in3days"] as const).map((w) => (
                  <button key={w} type="button" aria-pressed={l.followUp === w} onClick={() => dispatch({ type: "schedule", when: w })}>{S[w]}</button>
                ))}
              </div>
            </fieldset>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="hint" style={{ marginBottom: 6 }}>{S.logCall}</legend>
              <div className="seg" role="group" aria-label={S.logCall}>
                <button type="button" aria-pressed={l.outcome === "no_answer"} onClick={() => dispatch({ type: "logCall", outcome: "no_answer" })}>{S.noAnswer}</button>
                <button type="button" aria-pressed={l.outcome === "interested"} onClick={() => dispatch({ type: "logCall", outcome: "interested" })}>{S.interested}</button>
              </div>
            </fieldset>
          </div>
        )}
      </div>

      <div className="panel op">
        <div className="panel-head">
          <h3>{S.board}</h3>
          <span style={{ display: "inline-flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span className="hint num">{fill(S.day, { n: s.clockDays })}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "advanceClock" })}>{S.advance}</button>
          </span>
        </div>
        <div className="board">
          {(["new", "scheduled", "contacted"] as CrmStage[]).map((col) => (
            <div className="col" key={col}>
              <h4><span>{S[col]}</span><span className="num">{l?.stage === col ? 1 : 0}</span></h4>
              {l?.stage === col && (
                <div className="item" data-testid="crm-card">
                  <strong>{S.enquiry}</strong>
                  <span className="muted">{S.owner}: {owner ?? "—"}</span>
                  {l.followUp && <span className="muted">{S.followUp}: {S[l.followUp]}</span>}
                  <span style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {flags.missingOwner && <span className="chip chip-bad">{S.flagOwner}</span>}
                    {flags.missingNext && l.stage !== "contacted" && <span className="chip chip-warn">{S.flagNext}</span>}
                    {flags.overdue && <span className="chip chip-bad">{S.flagOverdue}</span>}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
        {!l && <p className="hint" style={{ marginTop: 10 }}>{S.noLead}</p>}
      </div>
    </DemoShell>
  );
}
