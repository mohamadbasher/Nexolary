"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dict } from "@/content/types";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n";
import { MARKETS, MARKET_CODES, TIMEZONES, type Market } from "@/content/markets";
import { readMarket, writeMarket } from "@/lib/market-client";
import { track } from "@/lib/analytics";
import { MARKETING_OPT_IN } from "@/lib/features";
import { plural } from "@/lib/plural";
import { IconAlert, IconCheck } from "@/ui/icons";
import { normalizePhone } from "./schema";

type Opt = { value: string; label: string };
type Props = {
  locale: Locale;
  t: Dict["form"];
  markets: Record<Market, string>;
  services: Opt[];
  demos: Record<string, string>;
  industries: Record<string, string>;
  serviceTitles: Record<string, string>;
  privacyHref: string;
};

type Values = {
  name: string; company: string; market: Market | ""; service: string; channel: "" | "phone" | "whatsapp" | "email";
  email: string; callingCode: string; phone: string; replyLanguage: Locale; tools: string; notes: string;
  contactTime: "any" | "morning" | "afternoon" | "evening"; timezone: string; ack: boolean; marketing: boolean; website: string;
};
type Ctx = { service?: string; demo?: string; industry?: string; src?: string };
type FieldKey = "name" | "market" | "channel" | "email" | "phone" | "ack" | "notes" | "tools" | "company";

const DRAFT_KEY = "nx_enquiry_draft_v1";
const ATTEMPT_KEY = "nx_enquiry_attempt_v1";

function newAttemptKey(): string {
  const a = new Uint8Array(18);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

export default function EnquiryForm(p: Props) {
  const { t } = p;
  const [v, setV] = useState<Values>({
    name: "", company: "", market: "", service: "help", channel: "", email: "", callingCode: "", phone: "",
    replyLanguage: p.locale, tools: "", notes: "", contactTime: "any", timezone: "Asia/Jerusalem", ack: false, marketing: false, website: "",
  });
  const [ctx, setCtx] = useState<Ctx>({});
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [banner, setBanner] = useState<{ tone: "bad" | "warn"; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);
  const openedAt = useRef<number>(0);
  const started = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const stepRef = useRef<HTMLHeadingElement>(null);

  // Restore a draft from this tab, then apply the page context (?service=&demo=&industry=&src=).
  useEffect(() => {
    openedAt.current = Date.now();
    let next: Partial<Values> = {};
    try { next = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}"); } catch { /* ignore */ }
    const q = new URLSearchParams(window.location.search);
    const c: Ctx = {};
    const svc = q.get("service");
    if (svc && p.serviceTitles[svc]) { c.service = svc; next.service = next.service && next.service !== "help" ? next.service : svc; }
    const demo = q.get("demo");
    if (demo && p.demos[demo]) c.demo = demo;
    const ind = q.get("industry");
    if (ind && p.industries[ind]) c.industry = ind;
    const src = q.get("src");
    if (src && /^[a-z0-9-]{1,40}$/.test(src)) c.src = src;
    const m = readMarket();
    if (!next.market && m) next.market = m;
    if (next.market && !next.callingCode) next.callingCode = MARKETS[next.market as Market]?.callingCode ?? "";
    if (next.market && !next.timezone) next.timezone = MARKETS[next.market as Market]?.timezone;
    // Restoring from browser storage must happen after hydration (the server has no access to it).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCtx(c);
    setV((cur) => ({ ...cur, ...next, ack: false, website: "" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep a draft in this tab only (never the acknowledgement or honeypot).
  useEffect(() => {
    if (receipt) return;
    const draft: Partial<Values> = { ...v };
    delete draft.ack;
    delete draft.website;
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* ignore */ }
  }, [v, receipt]);

  const closed = v.market !== "" && MARKETS[v.market].intake === "closed";

  function set<K extends keyof Values>(k: K, val: Values[K]) {
    if (!started.current) { started.current = true; track("brief_start", { locale: p.locale }); }
    setV((cur) => {
      const n = { ...cur, [k]: val };
      if (k === "market" && val) {
        const cfg = MARKETS[val as Market];
        n.callingCode = cfg.callingCode;
        n.timezone = cfg.timezone;
      }
      return n;
    });
    // Outside the updater: the header listens for this event and updates its own state.
    if (k === "market" && val) writeMarket(val as Market);
    if (errors[k as FieldKey]) setErrors((e) => ({ ...e, [k]: undefined }));
  }

  function validate(which: 1 | 2): Partial<Record<FieldKey, string>> {
    const e: Partial<Record<FieldKey, string>> = {};
    if (which === 1) {
      if (!v.name.trim()) e.name = t.errors.name;
      else if (v.name.length > 100) e.name = t.errors.tooLong;
      if (!v.market) e.market = t.errors.market;
      if (!closed) {
        if (!v.channel) e.channel = t.errors.channel;
        if (v.channel === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = t.errors.email;
        if ((v.channel === "phone" || v.channel === "whatsapp") && !normalizePhone(v.callingCode, v.phone)) e.phone = t.errors.phone;
        if (v.channel !== "email" && v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = t.errors.email;
      }
    } else {
      if (v.notes.length > 2000) e.notes = t.errors.tooLong;
      if (v.tools.length > 300) e.tools = t.errors.tooLong;
      if (!v.ack) e.ack = t.errors.ack;
    }
    return e;
  }

  function showErrors(e: Partial<Record<FieldKey, string>>) {
    setErrors(e);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  function next() {
    const e = validate(1);
    if (Object.keys(e).length) return showErrors(e);
    setErrors({});
    setStep(2);
    requestAnimationFrame(() => stepRef.current?.focus());
  }

  async function submit() {
    const e = { ...validate(1), ...validate(2) };
    if (Object.keys(e).length) {
      if (e.name || e.market || e.channel || e.email || e.phone) setStep(1);
      return showErrors(e);
    }
    setBanner(null);
    setSending(true);
    let key = sessionStorage.getItem(ATTEMPT_KEY);
    if (!key) { key = newAttemptKey(); sessionStorage.setItem(ATTEMPT_KEY, key); }
    const body = {
      attemptKey: key, locale: p.locale, name: v.name.trim(), company: v.company.trim(), market: v.market, service: v.service,
      channel: v.channel, email: v.email.trim(), callingCode: v.callingCode, phone: v.phone.trim(), replyLanguage: v.replyLanguage,
      tools: v.tools.trim(), notes: v.notes.trim(), contactTime: v.contactTime, timezone: v.timezone, ack: v.ack, marketing: MARKETING_OPT_IN && v.marketing,
      context: ctx, website: v.website, elapsedMs: Math.max(0, Date.now() - openedAt.current),
    };
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.receipt) {
        setReceipt(data.receipt);
        sessionStorage.removeItem(ATTEMPT_KEY);
        sessionStorage.removeItem(DRAFT_KEY);
        requestAnimationFrame(() => doneRef.current?.focus());
      } else if (res.status === 409) {
        sessionStorage.setItem(ATTEMPT_KEY, newAttemptKey());
        setBanner({ tone: "warn", text: t.errors.conflict });
      } else if (res.status === 429) setBanner({ tone: "bad", text: t.errors.throttled });
      else if (res.status === 403 && data.code === "closed") setBanner({ tone: "warn", text: t.errors.closed });
      else if (res.status === 400) {
        const map: Partial<Record<FieldKey, string>> = {};
        for (const f of (data.fields as string[]) ?? []) {
          const msg = (t.errors as unknown as Record<string, unknown>)[f];
          if (typeof msg === "string") map[f as FieldKey] = msg;
          else if (["notes", "tools", "company"].includes(f)) map[f as FieldKey] = t.errors.tooLong;
        }
        if (Object.keys(map).length) showErrors(map); else setBanner({ tone: "bad", text: t.errors.generic });
      } else setBanner({ tone: "bad", text: t.errors.unavailable });
    } catch {
      setBanner({ tone: "bad", text: t.errors.network });
    } finally {
      setSending(false);
    }
  }

  function restart() {
    setReceipt(null);
    setStep(1);
    setV((cur) => ({ ...cur, notes: "", tools: "", ack: false, marketing: false }));
    openedAt.current = Date.now();
  }

  const errList = useMemo(() => (Object.entries(errors).filter(([, m]) => m) as [FieldKey, string][]), [errors]);
  const err = (k: FieldKey) => (errors[k] ? { "aria-invalid": true as const, "aria-describedby": `${k}-err` } : {});
  const errMsg = (k: FieldKey) => (errors[k] ? <p className="err" id={`${k}-err`}><IconAlert size={16} /> {errors[k]}</p> : null);
  const opt = (s: string) => <span className="hint"> ({s})</span>;

  if (receipt) {
    return (
      <div className="form-card receipt" data-testid="enquiry-receipt">
        <span className="tick" aria-hidden="true"><IconCheck size={28} /></span>
        <h2 ref={doneRef} tabIndex={-1}>{t.savedTitle}</h2>
        <p>{t.saved}</p>
        <p className="ref"><span>{t.reference}</span> <strong className="num ltr" data-testid="receipt-ref">{receipt}</strong></p>
        <p className="muted">{t.savedNext}</p>
        <button type="button" className="btn btn-outline" onClick={restart}>{t.newEnquiry}</button>
      </div>
    );
  }

  const hasCtx = ctx.service || ctx.demo || ctx.industry;

  return (
    <form className="form-card form" noValidate onSubmit={(e) => { e.preventDefault(); if (step === 1) next(); else void submit(); }} data-testid="enquiry-form">
      <ol className="progress-steps" aria-label={t.title}>
        <li aria-current={step === 1 ? "step" : undefined} data-done={step > 1 || undefined}>{t.step1}</li>
        <li aria-current={step === 2 ? "step" : undefined}>{t.step2}</li>
      </ol>

      {hasCtx && (
        <div className="context">
          <span className="hint">{t.contextFrom}:</span>
          {ctx.service && <span className="chip chip-info">{p.serviceTitles[ctx.service]}</span>}
          {ctx.demo && <span className="chip chip-plain">{t.contextDemo}: {p.demos[ctx.demo]}</span>}
          {ctx.industry && <span className="chip chip-plain">{t.contextIndustry}: {p.industries[ctx.industry]}</span>}
          <button type="button" className="btn btn-outline btn-sm" style={{ minHeight: 30, padding: "2px 10px" }} onClick={() => setCtx({})}>{t.clear}</button>
        </div>
      )}

      {errList.length > 0 && (
        <div className="err-summary" ref={summaryRef} tabIndex={-1} role="alert">
          <p><strong>{plural(p.locale, errList.length, t.errors.summary)}</strong></p>
          <ul>
            {errList.map(([k, m]) => (
              <li key={k}><a href={`#f-${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(`f-${k}`)?.focus(); }}>{m}</a></li>
            ))}
          </ul>
        </div>
      )}
      {banner && <div className={`notice ${banner.tone}`} role="alert">{banner.text}</div>}

      {/* Honeypot for spam bots: hidden from people, screen readers and the tab order (inert). */}
      <div className="hp" aria-hidden="true" inert>
        <label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} name="website" /></label>
      </div>

      {step === 1 ? (
        <>
          <div className="row-2">
            <div className="field">
              <label htmlFor="f-name">{t.name}</label>
              <input id="f-name" className="input" autoComplete="name" maxLength={120} value={v.name} onChange={(e) => set("name", e.target.value)} {...err("name")} />
              {errMsg("name")}
            </div>
            <div className="field">
              <label htmlFor="f-company">{t.company}{opt(t.optional)}</label>
              <input id="f-company" className="input" autoComplete="organization" maxLength={120} value={v.company} onChange={(e) => set("company", e.target.value)} />
            </div>
          </div>
          <div className="row-2">
            <div className="field">
              <label htmlFor="f-market">{t.market}</label>
              <select id="f-market" className="select" value={v.market} onChange={(e) => set("market", e.target.value as Market)} {...err("market")}>
                <option value="" disabled>—</option>
                {MARKET_CODES.map((m) => <option key={m} value={m}>{p.markets[m]}</option>)}
              </select>
              {errMsg("market")}
            </div>
            <div className="field">
              <label htmlFor="f-service">{t.service}</label>
              <select id="f-service" className="select" value={v.service} onChange={(e) => set("service", e.target.value)}>
                <option value="help">{t.help}</option>
                {p.services.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {closed ? (
            <div className="notice warn" role="status" data-testid="market-closed">{t.marketClosed}</div>
          ) : (
            <>
              <fieldset className="field" id="f-channel" tabIndex={-1} {...(errors.channel ? { "aria-describedby": "channel-err" } : {})}>
                <legend>{t.channel}</legend>
                <div className="radio-cards">
                  {(["whatsapp", "phone", "email"] as const).map((c) => (
                    <label key={c} className="opt">
                      <input type="radio" name="channel" value={c} checked={v.channel === c} onChange={() => set("channel", c)} />
                      <span>{t.channels[c]}</span>
                    </label>
                  ))}
                </div>
                {errMsg("channel")}
              </fieldset>
              {(v.channel === "phone" || v.channel === "whatsapp") && (
                <div className="field">
                  <label htmlFor="f-phone">{t.phone}</label>
                  <div className="phone-row">
                    <select className="select ltr" aria-label={t.callingCode} value={v.callingCode} onChange={(e) => set("callingCode", e.target.value)}>
                      {[...new Set(MARKET_CODES.map((m) => MARKETS[m].callingCode).filter(Boolean))].map((cc) => <option key={cc} value={cc}>+{cc}</option>)}
                    </select>
                    <input id="f-phone" className="input ltr" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={32} value={v.phone} onChange={(e) => set("phone", e.target.value)} {...err("phone")} />
                  </div>
                  {errMsg("phone")}
                </div>
              )}
              {v.channel && (
                <div className="field">
                  <label htmlFor="f-email">{t.email}{v.channel !== "email" && opt(t.optional)}</label>
                  <input id="f-email" className="input ltr" type="email" inputMode="email" autoComplete="email" maxLength={254} value={v.email} onChange={(e) => set("email", e.target.value)} {...err("email")} />
                  {errMsg("email")}
                </div>
              )}
            </>
          )}
          <button type="submit" className="btn btn-pine btn-block" disabled={closed}>{t.next}</button>
        </>
      ) : (
        <>
          <h2 ref={stepRef} tabIndex={-1} className="sr-only">{t.step2}</h2>
          <div className="field">
            <label htmlFor="f-notes">{t.notes}{opt(t.optional)}</label>
            <textarea id="f-notes" className="textarea" rows={4} maxLength={2100} value={v.notes} onChange={(e) => set("notes", e.target.value)} aria-describedby="notes-hint" {...(errors.notes ? { "aria-invalid": true } : {})} />
            <p className="hint" id="notes-hint">{t.notesHint} {t.warning}</p>
            {errMsg("notes")}
          </div>
          <div className="field">
            <label htmlFor="f-tools">{t.tools}{opt(t.optional)}</label>
            <input id="f-tools" className="input" maxLength={320} value={v.tools} onChange={(e) => set("tools", e.target.value)} placeholder={t.toolsHint} />
            {errMsg("tools")}
          </div>
          <div className="row-2">
            <div className="field">
              <label htmlFor="f-lang">{t.language}</label>
              <select id="f-lang" className="select" value={v.replyLanguage} onChange={(e) => set("replyLanguage", e.target.value as Locale)}>
                {LOCALES.map((l) => <option key={l} value={l} lang={l}>{LOCALE_NAMES[l]}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-time">{t.time}</label>
              <select id="f-time" className="select" value={v.contactTime} onChange={(e) => set("contactTime", e.target.value as Values["contactTime"])}>
                {(["any", "morning", "afternoon", "evening"] as const).map((x) => <option key={x} value={x}>{t.times[x]}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="f-tz">{t.timezone}</label>
            <select id="f-tz" className="select ltr" value={v.timezone} onChange={(e) => set("timezone", e.target.value)}>
              {TIMEZONES.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>
          <p className="hint">{t.privacy} <Link href={p.privacyHref}>{t.privacyLink}</Link></p>
          <label className="check" htmlFor="f-ack">
            <input id="f-ack" type="checkbox" checked={v.ack} onChange={(e) => set("ack", e.target.checked)} {...err("ack")} />
            <span>{t.ack}</span>
          </label>
          {errMsg("ack")}
          {MARKETING_OPT_IN && (
            <label className="check" htmlFor="f-mkt">
              <input id="f-mkt" type="checkbox" checked={v.marketing} onChange={(e) => set("marketing", e.target.checked)} aria-describedby="mkt-hint" />
              <span>{t.marketing}<span className="hint" id="mkt-hint" style={{ display: "block" }}>{t.marketingHint}</span></span>
            </label>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>{t.prev}</button>
            <button type="submit" className="btn btn-pine" style={{ flex: 1 }} disabled={sending} aria-busy={sending}>{sending ? t.sending : t.send}</button>
          </div>
        </>
      )}
    </form>
  );
}
