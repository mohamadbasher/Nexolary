import { redirect } from "next/navigation";
import { requireStaff } from "@/server/auth";
import { getDb } from "@/server/db";
import { can } from "@/server/permissions";
import { A } from "../../strings";
import { retryAction, runOutboxAction } from "../../actions";

const fmt = (d: Date | string | null) => (d ? new Date(d).toLocaleString("ar", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jerusalem" }) : "—");

export default async function Outbox({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const s = await requireStaff();
  if (!can(s.role, "outbox.view")) redirect("/admin?err=forbidden");
  const sp = await searchParams;
  const db = await getDb();
  const jobs = await db.selectFrom("notification_job").innerJoin("lead", "lead.id", "notification_job.lead_id")
    .select(["notification_job.id", "notification_job.status", "notification_job.attempts", "notification_job.last_error", "notification_job.created_at", "notification_job.sent_at", "lead.receipt", "lead.id as lead_id"])
    .orderBy("notification_job.created_at", "desc").limit(50).execute();
  const sink = await db.selectFrom("dev_mail").selectAll().orderBy("id", "desc").limit(5).execute();
  return (
    <>
      <h1>{A.outbox.title}</h1>
      <p className="adm-intro">{A.outbox.intro}</p>
      {sp.ok && <p className="adm-flash ok">{A.lead.done}</p>}
      <form action={runOutboxAction} style={{ marginBottom: 14 }}><button className="btn btn-outline btn-sm">{A.outbox.run}</button></form>
      {jobs.length === 0 ? <p className="adm-card">{A.outbox.empty}</p> : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead><tr><th>{A.queue.receipt}</th><th>{A.outbox.status}</th><th>{A.outbox.attempts}</th><th>{A.outbox.error}</th><th>{A.queue.created}</th><th /></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td><a href={`/admin/leads/${j.lead_id}`} className="ltr num">{j.receipt}</a></td>
                  <td><span className={`chip ${j.status === "sent" ? "chip-ok" : j.status === "blocked" ? "chip-bad" : "chip-warn"}`}>{A.outbox.st[j.status]}</span></td>
                  <td className="num">{j.attempts}</td>
                  <td className="adm-mono">{j.last_error ?? "—"}</td>
                  <td className="hint">{fmt(j.created_at)}</td>
                  <td>{j.status === "blocked" && <form action={retryAction}><input type="hidden" name="job" value={j.id} /><button className="btn btn-pine btn-sm">{A.outbox.retry}</button></form>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {sink.length > 0 && (
        <section className="adm-card" style={{ marginTop: 20 }}>
          <h2>{A.outbox.sink}</h2>
          <ul className="adm-tl">{sink.map((m) => <li key={m.id}><time>{fmt(m.created_at)} · <span className="ltr">{m.to_addr}</span></time><strong className="ltr">{m.subject}</strong><div className="adm-mono hint">{m.body}</div></li>)}</ul>
        </section>
      )}
    </>
  );
}
