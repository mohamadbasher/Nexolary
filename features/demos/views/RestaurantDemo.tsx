"use client";

import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { restaurantInit, restaurantReducer, type MenuItem } from "../machines";
import { demoStrings } from "../strings";
import { fill, noticeOf, toneOf, type DemoViewProps } from "./common";

const ITEMS: MenuItem[] = ["sandwich", "salad", "soup"];

export default function RestaurantDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).restaurant;
  const { state: s, dispatch, undo, reset, canUndo } = useDemo(restaurantReducer, restaurantInit, { demoId: "restaurant", locale });
  const locked = s.ticket !== null;
  const blockedLine = s.basket.find((l) => !s.available[l.item]);
  const firstFree = ITEMS.find((i) => s.available[i] && !s.basket.some((l) => l.item === i));
  const current = s.kitchen === "ready" ? 5 : locked ? 4 : s.notice === "replaced" ? 3 : blockedLine ? 2 : s.basket.length ? 1 : 0;
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4, S.s5], current, s.done);
  const kitchenLabel = { none: "", received: S.received, preparing: S.preparing, ready: S.ready }[s.kitchen];

  return (
    <DemoShell
      demoId="restaurant" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, s.notice)} tone={toneOf(s.notice)} done={s.done} canUndo={canUndo} onUndo={undo} onReset={reset}
    >
      <div className="row-2">
        <div className="panel">
          <div className="panel-head"><h3>{S.menu}</h3><span className="chip chip-plain">{S.guest}</span></div>
          <ul className="option-list">
            {ITEMS.map((i) => {
              const inBasket = s.basket.some((l) => l.item === i);
              const off = !s.available[i];
              return (
                <li key={i} className="option" style={{ cursor: "default", flexWrap: "wrap" }}>
                  <span>{S[i]} {off && <span className="chip chip-bad">{S.soldOut}</span>}</span>
                  <span style={{ display: "inline-flex", gap: 6 }}>
                    {i === "sandwich" && (
                      <button type="button" className="btn btn-pine btn-sm" disabled={locked || inBasket} onClick={() => dispatch({ type: "add", item: i, modifier: "no_onion" })}>{S.addNoOnion}</button>
                    )}
                    <button type="button" className="btn btn-outline btn-sm" disabled={locked || inBasket} onClick={() => dispatch({ type: "add", item: i })}>{S.add}</button>
                  </span>
                </li>
              );
            })}
          </ul>
          <h4 style={{ margin: "16px 0 8px", fontSize: "0.95rem" }}>{S.basket}</h4>
          {!s.basket.length ? <p className="muted">{S.empty}</p> : (
            <ul className="option-list">
              {s.basket.map((l) => {
                const off = !s.available[l.item];
                return (
                  <li key={l.item} className="option" style={{ cursor: "default", flexWrap: "wrap", borderColor: off ? "var(--danger)" : undefined }}>
                    <span>{S[l.item]}{l.modifier === "no_onion" && <span className="muted"> · {S.noOnion}</span>}</span>
                    {!locked && (
                      <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
                        {off && firstFree && (
                          <button type="button" className="btn btn-pine btn-sm" onClick={() => dispatch({ type: "replace", from: l.item, to: firstFree })}>{fill(S.replaceWith, { item: S[firstFree] })}</button>
                        )}
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "remove", item: l.item })}>{S.remove}</button>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <button type="button" className="btn btn-pine" onClick={() => dispatch({ type: "send" })}>{S.send}</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "callWaiter" })}>{S.callWaiter}</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "requestBill" })} disabled={s.billRequested}>{S.requestBill}</button>
          </div>
        </div>

        <div className="stack">
          <div className="panel op">
            <div className="panel-head"><h3>{S.availability}</h3><span className="chip chip-info">{S.staff}</span></div>
            <ul className="option-list">
              {ITEMS.map((i) => (
                <li key={i}>
                  <button type="button" className="option" aria-pressed={!s.available[i]} onClick={() => dispatch({ type: "toggleAvailability", item: i })}>
                    <span>{S[i]}</span>
                    <span className={`chip ${s.available[i] ? "chip-ok" : "chip-bad"}`}>{s.available[i] ? S.markOff : S.markOn}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel op">
            <div className="panel-head"><h3>{S.kitchen}</h3>{kitchenLabel && <span className={`chip ${s.kitchen === "ready" ? "chip-ok" : "chip-warn"}`}>{kitchenLabel}</span>}</div>
            {s.ticket ? (
              <div className="ticket" data-testid="kitchen-ticket">
                <span className="big">{S.table} <span className="num">{s.ticket.table}</span> · {S.branch}</span>
                {s.ticket.lines.map((l) => <span key={l.item}>1 × {S[l.item]}{l.modifier === "no_onion" ? ` — ${S.noOnion}` : ""}</span>)}
                <span className="muted num">{S.ticket} × {s.sentCount}</span>
              </div>
            ) : <p className="muted">—</p>}
            {s.ticket && s.kitchen !== "ready" && (
              <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={() => dispatch({ type: "advanceKitchen" })}>{S.advance}</button>
            )}
            {(s.waiterCalls > 0 || s.billRequested) && (
              <p className="hint" style={{ marginTop: 10 }}>
                {s.waiterCalls > 0 && fill(S.waiterCalls, { n: s.waiterCalls })}{s.waiterCalls > 0 && s.billRequested ? " · " : ""}{s.billRequested && S.billRequested}
              </p>
            )}
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
