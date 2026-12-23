"use client";

import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { asstBrief, asstInit, asstReducer, type AsstMessage } from "../machines";
import { demoStrings } from "../strings";
import { labelOf, listSep, noticeOf, toneOf, type DemoViewProps } from "./common";
import { href } from "@/lib/i18n";

const QUESTIONS = [
  { field: "teams", q: "q_teams", options: ["1-3", "4-10", "10+"] },
  { field: "software", q: "q_software", options: ["spreadsheet", "paper", "other_system"] },
  { field: "timeline", q: "q_timeline", options: ["this_quarter", "later"] },
] as const;

export default function AssistantDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).assistant;
  const L = S as Record<string, string>;
  const { state: s, dispatch, undo, reset, canUndo } = useDemo(asstReducer, asstInit, { demoId: "assistant", locale });
  const brief = asstBrief(s);
  const current = s.handoff ? 4 : s.escalated ? 3 : s.phase === "brief" ? 3 : s.message ? 1 : 0;
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4], current, s.handoff);

  return (
    <DemoShell
      demoId="assistant" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, s.notice)} tone={toneOf(s.notice)} done={s.done} canUndo={canUndo} onUndo={undo} onReset={reset}
    >
      <p className="chip chip-info" style={{ justifySelf: "start", whiteSpace: "normal" }}>{S.scripted}</p>
      <div className="panel">
        <div className="panel-head"><h3>{S.pick}</h3></div>
        <div className="option-list">
          {(["maintenance", "guarantee", "override"] as AsstMessage[]).map((m) => (
            <button key={m} type="button" className="option" aria-pressed={s.message === m} onClick={() => dispatch({ type: "pick", message: m })}>
              <span>{L[`m_${m}`]}</span>
            </button>
          ))}
        </div>
      </div>

      {s.message && (
        <div className="panel">
          <div className="chat" aria-live="polite">
            <div className="bubble user"><span className="who">{S.you}</span>{L[`m_${s.message}`]}</div>
            {s.escalated ? (
              <div className="bubble bot"><span className="who">{S.bot}</span>{S.escalatedText}</div>
            ) : (
              QUESTIONS.map((q, i) => {
                const prevAnswered = QUESTIONS.slice(0, i).every((p) => s[p.field]);
                if (!prevAnswered) return null;
                const val = s[q.field];
                return (
                  <div key={q.field} style={{ display: "grid", gap: 8 }}>
                    <div className="bubble bot"><span className="who">{S.bot}</span>{L[q.q]}</div>
                    <div className="seg" role="group" aria-label={L[q.q]} style={{ justifySelf: "end", flexWrap: "wrap" }}>
                      {q.options.map((o) => (
                        <button key={o} type="button" aria-pressed={val === o} onClick={() => dispatch({ type: "answer", field: q.field, value: o })}>{L[o]}</button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {s.message && (
        <div className="panel op" data-testid="asst-brief">
          <div className="panel-head"><h3>{S.brief}</h3><span className="chip chip-warn">{S.human}: {S.always}</span></div>
          <dl className="kv">
            <dt>{S.proposed}</dt><dd>{brief.proposedServiceId ? S.fieldService : "—"}</dd>
            {brief.summary && <>
              <dt>{S.teams}</dt><dd>{brief.summary.teams ? L[brief.summary.teams] : "—"}</dd>
              <dt>{S.software}</dt><dd>{brief.summary.software ? L[brief.summary.software] : "—"}</dd>
              <dt>{S.timeline}</dt><dd>{brief.summary.timeline ? L[brief.summary.timeline] : "—"}</dd>
            </>}
            <dt>{S.missing}</dt><dd>{brief.missingFields.length ? brief.missingFields.map((f) => L[f]).join(listSep(locale)) : S.none}</dd>
            <dt>{S.sources}</dt><dd style={{ fontWeight: 500, fontSize: "0.85rem" }}>{brief.citations.length
              /* The citation keeps its real path as the link; the visitor reads the section name in their language. */
              ? brief.citations.map((c, i) => <span key={c}>{i > 0 && " · "}<a href={href(locale, "/" + c)}>{L["src_" + (c.split("#")[1] ?? "")] ?? c}</a></span>)
              : S.none}</dd>
            <dt>{labelOf(S.outbound)}</dt><dd className="num">{s.outboundCalls}</dd>
          </dl>
          <button type="button" className="btn btn-pine" style={{ marginTop: 14 }} disabled={s.handoff} onClick={() => dispatch({ type: "handoff" })}>{S.handoff}</button>
        </div>
      )}
    </DemoShell>
  );
}
