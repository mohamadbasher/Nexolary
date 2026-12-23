"use client";

import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { BOOKING_SLOTS, bookingInit, bookingReducer, isPastSlot } from "../machines";
import { demoStrings } from "../strings";
import { fill, listSep, noticeOf, toneOf, type DemoViewProps } from "./common";

export default function BookingDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).booking;
  const { state: s, dispatch, undo, reset, canUndo } = useDemo(bookingReducer, bookingInit, { demoId: "booking", locale });
  const confirmed = s.bookings.filter((b) => b.status === "confirmed");
  const takenBy = (slot: string) => confirmed.find((b) => b.staff === s.staff && b.day === s.day && b.slot === slot);
  const hasA = s.bookings.some((b) => b.customer === "A");
  const current = s.reopened ? 5 : s.phase === "conflict" || s.phase === "waitlisted" || confirmed.length >= 2 ? 3 : hasA && s.customer === "B" ? 2 : hasA ? 2 : s.slot ? 1 : 0;
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4, S.s5], current, s.done);
  const other = s.customer === "A" ? "B" : "A";

  return (
    <DemoShell
      demoId="booking" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, s.notice)} tone={toneOf(s.notice)} done={s.done} canUndo={canUndo} onUndo={undo} onReset={reset}
    >
      <div className="panel">
        <div className="panel-head">
          <h3>{S.service}</h3>
          <span className="chip chip-info">{S.customer}: {S[s.customer]}</span>
        </div>
        <p className="hint">{S.tz}</p>
        <div className="row-2" style={{ marginTop: 12 }}>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="hint" style={{ marginBottom: 6 }}>{S.staff}</legend>
            <div className="seg" role="group" aria-label={S.staff}>
              {(["maya", "adam"] as const).map((m) => (
                <button key={m} type="button" aria-pressed={s.staff === m} onClick={() => dispatch({ type: "chooseStaff", staff: m })}>{S[m]}</button>
              ))}
            </div>
          </fieldset>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="hint" style={{ marginBottom: 6 }}>{S.day}</legend>
            <div className="seg" role="group" aria-label={S.day}>
              {(["d1", "d2"] as const).map((d) => (
                <button key={d} type="button" aria-pressed={s.day === d} onClick={() => dispatch({ type: "chooseDay", day: d })}>{S[d]}</button>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="slots" role="group" aria-label={S.time} style={{ marginTop: 14 }}>
          {BOOKING_SLOTS.map((slot) => {
            const past = isPastSlot(s.day, slot);
            const tb = takenBy(slot);
            return (
              <button
                key={slot} type="button" className={`slot ${past ? "past" : ""} ${tb ? "taken" : ""}`} aria-pressed={s.slot === slot}
                aria-disabled={past || undefined} onClick={() => dispatch({ type: "chooseSlot", slot })}
                aria-label={`${slot}${past ? ` · ${S.past}` : tb ? ` · ${S.takenL}` : ""}`}
              >
                {slot}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          <button type="button" className="btn btn-pine" onClick={() => dispatch({ type: "confirm" })}>{S.confirm}</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "switchCustomer" })}>{fill(S.switchTo, { c: S[other] })}</button>
          {s.phase === "conflict" && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "joinWaitlist" })}>{S.waitlist}</button>
          )}
          {hasA && <button type="button" className="btn btn-outline btn-sm" onClick={() => dispatch({ type: "cancelFirst" })}>{S.cancelA}</button>}
        </div>
        {s.alternatives.length > 0 && (
          <div className="notice" style={{ marginTop: 14 }}>
            <strong>{S.alternatives}</strong>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              {s.alternatives.map((a) => (
                <button key={a} type="button" className="btn btn-outline btn-sm num" onClick={() => dispatch({ type: "takeAlternative", slot: a })}>{a}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="panel op">
        <div className="panel-head"><h3>{S.calendar}</h3></div>
        {!s.bookings.length ? <p className="muted">{S.none}</p> : (
          <table className="dtable">
            <tbody>
              {s.bookings.map((b, i) => (
                <tr key={i}>
                  <td>{S[b.customer]}</td>
                  <td>{S[b.staff as "maya" | "adam"]}</td>
                  <td>{S[b.day]}</td>
                  <td className="num">{b.slot}</td>
                  <td><span className={`chip ${b.status === "confirmed" ? "chip-ok" : "chip-plain"}`}>{b.status === "confirmed" ? S.confirmed : S.cancelled}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {s.waitlist.length > 0 && <p className="hint" style={{ marginTop: 10 }}>{S.waiting}: {s.waitlist.map((c) => S[c]).join(listSep(locale))}</p>}
      </div>
    </DemoShell>
  );
}
