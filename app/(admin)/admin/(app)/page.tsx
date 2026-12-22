import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStaff } from "@/server/auth";
import { getDb } from "@/server/db";
import { listLeads } from "@/server/leads";
import { can, STAGES } from "@/server/permissions";
import { MARKET_CODES } from "@/content/markets";
import { SERVICES } from "@/content/catalog";
import { getDict } from "@/content";
import { A } from "../strings";
import type { Stage } from "@/server/schema";

type SP = Promise<{ stage?: string; market?: string; service?: string; assignee?: string; q?: string; page?: string; sort?: string; err?: string }>;
const fmt = (d: Date | string | null) => (d ? new Date(d).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jerusalem" }) : "—");

export default async function Queue({ searchParams }: { searchParams: SP }) {
  const s = await requireStaff();
  if (!can(s.role, "leads.view")) redirect(can(s.role, "insights.view") ? "/admin/insights" : can(s.role, "content.draft") ? "/admin/content" : "/admin/security");
  const sp = await searchParams;
  const db = await getDb();
  const stage = sp.stage === "open" || (STAGES as string[]).includes(sp.stage ?? "") ? (sp.stage as Stage | "open") : undefined;
  const data = await listLeads(db, s, { stage, market: sp.market || undefined, service: sp.service || undefined, assignee: sp.assignee || undefined, q: sp.q?.slice(0, 80) || undefined, page: Number(sp.page) || 1, sort: sp.sort === "due" ? "due" : "new" });
  const staff = can(s.role, "leads.assign") ? await db.selectFrom("staff").select(["user_id", "display_name"]).where("active", "=", true).execute() : [];
  const ar = getDict("ar");
  const qs = (page: number) => {
    const p = new URLSearchParams(Object.entries({ ...sp, page: String(page) }).filter(([k, v]) => v && k !== "err") as [string, string][]);
    return `/admin?${p}`;
  };
  return (
    <>
      <h1>{A.queue.title}</h1>
      <p className="adm-intro">{A.queue.total.replace("{n}", String(data.total))} · {A.queue.tz}</p>
      {sp.err === "forbidden" && <p className="adm-flash bad">{A.lead.forbidden}</p>}
      <form className="adm-filters" method="get">
        <div className="field"><label htmlFor="q">{A.queue.search}</label><input id="q" name="q" className="input" defaultValue={sp.q} /></div>
        <div className="field"><label htmlFor="stage">{A.queue.stage}</label>
          <select id="stage" name="stage" className="select" defaultValue={sp.stage ?? ""}>
            <option value="">{A.queue.all}</option><option value="open">{A.queue.open}</option>
            {STAGES.map((st) => <option key={st} value={st}>{A.stages[st]}</option>)}
          </select></div>
        <div className="field"><label htmlFor="market">{A.queue.market}</label>
          <select id="market" name="market" className="select" defaultValue={sp.market ?? ""}>
            <option value="">{A.queue.all}</option>{MARKET_CODES.map((m) => <option key={m} value={m}>{ar.markets[m]}</option>)}
          </select></div>
        <div className="field"><label htmlFor="service">{A.queue.service}</label>
          <select id="service" name="service" className="select" defaultValue={sp.service ?? ""}>
            <option value="">{A.queue.all}</option><option value="help">{ar.form.help}</option>
            {SERVICES.map((x) => <option key={x.slug} value={x.slug}>{ar.services[x.slug].title}</option>)}
          </select></div>
        {staff.length > 0 && (
          <div className="field"><label htmlFor="assignee">{A.queue.assignee}</label>
            <select id="assignee" name="assignee" className="select" defaultValue={sp.assignee ?? ""}>
              <option value="">{A.queue.all}</option><option value="none">{A.queue.none}</option>
              {staff.map((x) => <option key={x.user_id} value={x.user_id}>{x.display_name}</option>)}
            </select></div>
        )}
        <div className="field"><label htmlFor="sort">{A.queue.sort}</label>
          <select id="sort" name="sort" className="select" defaultValue={sp.sort ?? "new"}>
            <option value="new">{A.queue.sortNew}</option><option value="due">{A.queue.sortDue}</option>
          </select></div>
        <button className="btn btn-pine">{A.queue.filter}</button>
      </form>
      {data.rows.length === 0 ? <p className="adm-card">{A.queue.empty}</p> : (
        <div className="adm-scroll">
          <table className="adm-table" data-testid="lead-table">
            <thead><tr><th>{A.queue.receipt}</th><th>{A.queue.name}</th><th>{A.queue.service}</th><th>{A.queue.market}</th><th>{A.queue.stage}</th><th>{A.queue.assignee}</th><th>{A.queue.next}</th><th>{A.queue.created}</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/admin/leads/${r.id}`} className="ltr num">{r.receipt}</Link>{r.possible_duplicate && <div><span className="chip chip-warn">{A.queue.dup}</span></div>}</td>
                  <td>{r.name}{r.company && <div className="hint">{r.company}</div>}</td>
                  <td>{r.service === "help" ? ar.form.help : ar.services[r.service as keyof typeof ar.services]?.title ?? r.service}</td>
                  <td>{ar.markets[r.market as keyof typeof ar.markets] ?? r.market}<div className="hint">{A.channels[r.channel as keyof typeof A.channels]}</div></td>
                  <td><span className={`chip ${r.stage === "new" ? "chip-info" : r.stage === "won" ? "chip-ok" : r.stage === "lost" ? "chip-plain" : "chip-warn"}`}>{A.stages[r.stage]}</span></td>
                  <td>{r.assignee_name ?? <span className="chip chip-bad">{A.queue.none}</span>}</td>
                  <td>{r.next_action || "—"}{r.next_action_at && <div className="hint">{fmt(r.next_action_at)}</div>}</td>
                  <td className="hint">{fmt(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="adm-pager">
        {data.page > 1 && <Link className="btn btn-outline btn-sm" href={qs(data.page - 1)}>{A.queue.prev}</Link>}
        <span className="hint">{A.queue.page.replace("{p}", String(data.page)).replace("{n}", String(data.pages))}</span>
        {data.page < data.pages && <Link className="btn btn-outline btn-sm" href={qs(data.page + 1)}>{A.queue.nextPage}</Link>}
      </div>
    </>
  );
}
