"use client";

import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { shopInit, shopReducer, type Variant } from "../machines";
import { demoStrings } from "../strings";
import { fill, noticeOf, toneOf, type DemoViewProps } from "./common";
import { pluralOf } from "@/lib/plural";

export default function ShopDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).shop;
  const { state: s, dispatch, undo, reset, canUndo } = useDemo(shopReducer, shopInit, { demoId: "shop", locale });
  const reserved = s.order?.status === "reserved";
  const triedAnother = s.log.some((l) => l.startsWith("rejected:"));
  const current = s.order?.status === "cancelled" ? 5 : triedAnother ? 4 : reserved ? 3 : s.variant && s.pickup ? 2 : s.variant ? 1 : 0;
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4, S.s5], current, s.done);
  const logLine = (l: string) => {
    const [k, v] = l.split(":");
    const name = S[v as Variant];
    return k === "reserve" ? fill(S.logReserve, { v: name }) : k === "restore" ? fill(S.logRestore, { v: name }) : fill(S.logRejected, { v: name });
  };

  return (
    <DemoShell
      demoId="shop" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, s.notice)} tone={toneOf(s.notice)} done={s.done} canUndo={canUndo} onUndo={undo} onReset={reset}
    >
      <div className="row-2">
        <div className="panel">
          <div className="panel-head"><h3>{S.product}</h3></div>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="hint" style={{ marginBottom: 8 }}>{S.colour}</legend>
            <div className="option-list">
              {(["green", "sand"] as Variant[]).map((v) => (
                <button key={v} type="button" className="option" aria-pressed={s.variant === v} onClick={() => dispatch({ type: "selectVariant", variant: v })}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                    <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: 6, background: v === "green" ? "#3f9d6b" : "#D8C7A3" }} />
                    {S[v]}
                  </span>
                  <span className={`chip ${s.stock[v] === 0 ? "chip-bad" : s.stock[v] === 1 ? "chip-warn" : "chip-ok"}`}>
                    {s.stock[v] === 0 ? S.soldOut : <span className="num">{pluralOf(locale, S, "left", s.stock[v])}</span>}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset style={{ border: 0, padding: 0, margin: "14px 0 0" }}>
            <legend className="hint" style={{ marginBottom: 8 }}>{S.pickup}</legend>
            <div className="seg" role="group" aria-label={S.pickup}>
              {(["harbour", "centre"] as const).map((p) => (
                <button key={p} type="button" aria-pressed={s.pickup === p} onClick={() => dispatch({ type: "selectPickup", pickup: p })}>{S[p]}</button>
              ))}
            </div>
          </fieldset>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
            <button type="button" className="btn btn-pine" onClick={() => dispatch({ type: "confirm" })}>{S.confirm}</button>
            {reserved && <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "orderAnother" })}>{S.another}</button>}
            {reserved && <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "cancel" })}>{S.cancel}</button>}
          </div>
        </div>

        <div className="stack">
          {s.order && (
            <div className="ticket" data-testid="prep-card">
              <span className="big">{S.card}</span>
              <span>1 × {S.product} · {S[s.order.variant]}</span>
              <span>{S.pickup}: {S[s.order.pickup as "harbour" | "centre"]}</span>
              <span className={`chip ${s.order.status === "reserved" ? "chip-ok" : "chip-plain"}`} style={{ justifySelf: "start" }}>
                {s.order.status === "reserved" ? S.reserved : S.cancelled}
              </span>
            </div>
          )}
          <div className="panel op">
            <div className="panel-head"><h3>{S.stockView}</h3></div>
            <dl className="kv">
              <dt>{S.green}</dt><dd className="num">{s.stock.green}</dd>
              <dt>{S.sand}</dt><dd className="num">{s.stock.sand}</dd>
            </dl>
            <h4 style={{ margin: "14px 0 6px", fontSize: "0.85rem" }} className="muted">{S.log}</h4>
            {s.log.length ? (
              <ol style={{ margin: 0, paddingInlineStart: 18, fontSize: "0.9rem" }}>{s.log.map((l, i) => <li key={i}>{logLine(l)}</li>)}</ol>
            ) : <p className="hint">{S.noMoves}</p>}
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
