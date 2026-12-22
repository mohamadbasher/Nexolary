import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { requireStaff } from "@/server/auth";
import { getDb } from "@/server/db";
import { getLead } from "@/server/leads";
import { allowedTransitions, can, transitionNeeds } from "@/server/permissions";
import { getDict } from "@/content";
import { A } from "../../../strings";
import { assignAction, nextAction, noteAction, stageAction, withdrawMarketingAction } from "../../../actions";
import type { Stage } from "@/server/schema";

const fmt = (d: Date | string | null) => (d ? new Date(d).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jerusalem" }) : "—");
const localInput = (d: Date | string | null) => (d ? new Date(new Date(d).getTime() - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

export default async function LeadPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  const s = await requireStaff();
  const { id } = await params;
  const sp = await searchParams;
  const db = await getDb();
  const data = await getLead(db, s, id);
  if (!data) notFound();
  const { lead, events, notes, consents, jobs } = data;
  const ar = getDict("ar");
  const stage = lead.stage as Stage;
  const transitions = allowedTransitions(stage, s.role);
  const staff = can(s.role, "leads.assign")
    ? await db.selectFrom("staff").select(["user_id", "display_name", "role"]).where("active", "=", true).where("role", "in", ["owner", "sales"]).execute()
    : [];
  const canEdit = can(s.role, "leads.edit");
  const timeline = [
    ...events.map((e) => ({ at: e.created_at, kind: e.kind, who: e.display_name, detail: e.detail as Record<string, unknown>, note: false })),
    ...notes.map((n) => ({ at: n.created_at, kind: "note", who: n.display_name, detail: { body: n.body } as Record<string, unknown>, note: true })),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  const flash = sp.ok ? { tone: "ok", text: A.lead.done } : sp.err ? { tone: "bad", text: (A.lead as Record<string, unknown>)[sp.err] as string ?? A.lead.invalid } : null;

  return (
    <>
      <p><Link href="/admin" className="link-arrow">{A.lead.back}</Link></p>
      <h1 style={{ marginTop: 10 }}>{lead.name} <span className="hint ltr num" style={{ fontSize: "1rem" }}>{lead.receipt}</span></h1>
      <p className="adm-intro">
        <span className="chip chip-info">{A.stages[stage]}</span>{" "}
        {lead.service === "help" ? ar.form.help : ar.services[lead.service as keyof typeof ar.services]?.title}
        {" · "}{ar.markets[lead.market as keyof typeof ar.markets]}
      </p>
      {flash && <p className={`adm-flash ${flash.tone}`} role="status" data-testid="lead-flash">{flash.text}</p>}
      {lead.possible_duplicate && <p className="adm-flash bad">{A.lead.dup}</p>}

      <div className="adm-grid" style={{ marginTop: 16 }}>
        <div style={{ display: "grid", gap: 20 }}>
          <section className="adm-card">
            <h2>{A.lead.contact}</h2>
            <dl className="kv">
              <dt>{A.queue.name}</dt><dd>{lead.name}{lead.company && ` · ${lead.company}`}</dd>
              <dt>{ar.form.channel}</dt><dd>{A.channels[lead.channel as keyof typeof A.channels]}</dd>
              {lead.phone_e164 && <><dt>{ar.form.phone}</dt><dd className="ltr num"><a href={`tel:${lead.phone_e164}`}>{lead.phone_e164}</a></dd></>}
              {lead.email && <><dt>{ar.form.email}</dt><dd className="ltr"><a href={`mailto:${lead.email}`}>{lead.email}</a></dd></>}
              <dt>{A.lead.reply}</dt><dd>{lead.reply_language}</dd>
              <dt>{A.lead.time}</dt><dd>{A.times[lead.contact_time as keyof typeof A.times]}</dd>
              <dt>{A.lead.tz}</dt><dd className="ltr">{lead.timezone}</dd>
            </dl>
          </section>
          <section className="adm-card">
            <h2>{A.lead.notes}</h2>
            <p dir="auto" style={{ whiteSpace: "pre-wrap" }}>{lead.notes || "—"}</p>
            {lead.tools && <p className="hint">{A.lead.tools}: {lead.tools}</p>}
            <h2 style={{ marginTop: 8 }}>{A.lead.context}</h2>
            <p className="hint">
              {[lead.ctx_service && ar.services[lead.ctx_service as keyof typeof ar.services]?.title, lead.ctx_demo && `${ar.form.contextDemo}: ${ar.demos[lead.ctx_demo as keyof typeof ar.demos]?.title}`,
                lead.ctx_industry && ar.industries[lead.ctx_industry as keyof typeof ar.industries]?.title, lead.ctx_src && `src: ${lead.ctx_src}`, `/${lead.locale}`].filter(Boolean).join(" · ")}
            </p>
          </section>
          <section className="adm-card">
            <h2>{A.lead.timeline}</h2>
            <ol className="adm-tl" data-testid="timeline">
              {timeline.map((t, i) => (
                <li key={i} className={t.note ? "note" : ""}>
                  <time>{fmt(t.at)}{t.who ? ` · ${t.who}` : ""}</time>
                  {t.note ? <span dir="auto" style={{ whiteSpace: "pre-wrap", display: "block" }}>{String(t.detail.body)}</span> : (
                    <span>
                      {(A.lead.ev as Record<string, string>)[t.kind] ?? t.kind}
                      {t.kind === "stage" && `: ${A.stages[t.detail.from as Stage]} ← ${A.stages[t.detail.to as Stage]}`}
                      {t.kind === "next_action" && t.detail.text ? `: ${t.detail.text}` : ""}
                      {t.detail.note ? <span className="hint"> — {String(t.detail.note)}</span> : null}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {canEdit && (
              <form action={noteAction} className="form" style={{ gap: 10 }}>
                <input type="hidden" name="id" value={lead.id} />
                <label htmlFor="body" className="sr-only">{A.lead.addNote}</label>
                <textarea id="body" name="body" className="textarea" rows={3} maxLength={4000} placeholder={A.lead.addNote} required />
                <button className="btn btn-outline btn-sm" style={{ justifySelf: "start" }}>{A.lead.save}</button>
              </form>
            )}
          </section>
        </div>

        <div style={{ display: "grid", gap: 20 }}>
          {canEdit && transitions.length > 0 && (
            <section className="adm-card">
              <h2>{A.lead.stage}</h2>
              <form action={stageAction} className="form" style={{ gap: 10 }}>
                <input type="hidden" name="id" value={lead.id} />
                <input type="hidden" name="version" value={lead.version} />
                <div className="field"><label htmlFor="to">{A.lead.to}</label>
                  <select id="to" name="to" className="select">{transitions.map((t) => <option key={t} value={t}>{A.stages[t]}{transitionNeeds(stage, t) ? " *" : ""}</option>)}</select></div>
                <div className="field"><label htmlFor="note">{A.lead.reason}</label>
                  <input id="note" name="note" className="input" maxLength={500} aria-describedby="note-hint" />
                  <p className="hint" id="note-hint">{A.lead.reasonHint}</p></div>
                <button className="btn btn-pine btn-sm" style={{ justifySelf: "start" }}>{A.lead.move}</button>
              </form>
            </section>
          )}
          {staff.length > 0 && (
            <section className="adm-card">
              <h2>{A.lead.assign}</h2>
              <form action={assignAction} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input type="hidden" name="id" value={lead.id} />
                <input type="hidden" name="version" value={lead.version} />
                <label htmlFor="assignee" className="sr-only">{A.lead.assign}</label>
                <select id="assignee" name="assignee" className="select" defaultValue={lead.assignee ?? ""} style={{ flex: 1 }}>
                  <option value="">{A.queue.none}</option>
                  {staff.map((x) => <option key={x.user_id} value={x.user_id}>{x.display_name} · {A.roles[x.role]}</option>)}
                </select>
                <button className="btn btn-outline btn-sm">{A.lead.save}</button>
              </form>
            </section>
          )}
          {canEdit && (
            <section className="adm-card">
              <h2>{A.lead.nextAction}</h2>
              <form action={nextAction} className="form" style={{ gap: 10 }}>
                <input type="hidden" name="id" value={lead.id} />
                <input type="hidden" name="version" value={lead.version} />
                <label htmlFor="text" className="sr-only">{A.lead.nextAction}</label>
                <input id="text" name="text" className="input" maxLength={200} defaultValue={lead.next_action} />
                <label htmlFor="at" className="sr-only">{A.queue.created}</label>
                <input id="at" name="at" type="datetime-local" className="input ltr" defaultValue={localInput(lead.next_action_at)} />
                <button className="btn btn-outline btn-sm" style={{ justifySelf: "start" }}>{A.lead.save}</button>
              </form>
            </section>
          )}
          <section className="adm-card">
            <h2>{A.lead.consent}</h2>
            <dl className="kv">
              {consents.map((c) => (
                <Fragment key={c.id}><dt>{c.kind === "privacy_ack" ? A.lead.ack : A.lead.marketing}</dt><dd>{c.granted ? A.lead.yes : A.lead.no} <span className="hint ltr">({c.text_version})</span></dd></Fragment>
              ))}
            </dl>
            {canEdit && consents.filter((c) => c.kind === "marketing").at(-1)?.granted && (
              <form action={withdrawMarketingAction}><input type="hidden" name="id" value={lead.id} /><button className="btn btn-outline btn-sm">{A.lead.withdraw}</button></form>
            )}
            <h2 style={{ marginTop: 6 }}>{A.lead.notifications}</h2>
            <p className="hint">{jobs.map((j) => `${A.outbox.st[j.status as keyof typeof A.outbox.st]} (${j.attempts})`).join(" · ") || "—"}</p>
          </section>
        </div>
      </div>
    </>
  );
}
