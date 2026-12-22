import { redirect } from "next/navigation";
import { requireStaff } from "@/server/auth";
import { getDb } from "@/server/db";
import { insights } from "@/server/leads";
import { can, suppress } from "@/server/permissions";
import { getDict } from "@/content";
import { A } from "../../strings";

function Bars({ rows }: { rows: { label: string; n: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <p className="hint">—</p>;
  return (
    <div className="adm-bars">
      {rows.map((r) => (
        <div className="r" key={r.label}>
          <span>{r.label}</span>
          <span className="b" aria-hidden="true"><span style={{ width: `${r.n < 5 ? 8 : Math.round((r.n / max) * 100)}%` }} /></span>
          <strong className="num">{suppress(r.n)}</strong>
        </div>
      ))}
    </div>
  );
}

export default async function Insights() {
  const s = await requireStaff();
  if (!can(s.role, "insights.view")) redirect("/admin?err=forbidden");
  const d = await insights(await getDb());
  const ar = getDict("ar");
  const n = (x: unknown) => Number(x);
  return (
    <>
      <h1>{A.insights.title}</h1>
      <p className="adm-intro">{A.insights.intro}</p>
      <div className="adm-grid">
        <section className="adm-card"><h2>{A.insights.stage}</h2><Bars rows={d.byStage.map((r) => ({ label: A.stages[r.stage], n: n(r.n) }))} /></section>
        <section className="adm-card"><h2>{A.insights.market}</h2><Bars rows={d.byMarket.map((r) => ({ label: ar.markets[r.market as keyof typeof ar.markets] ?? r.market, n: n(r.n) }))} /></section>
        <section className="adm-card"><h2>{A.insights.service}</h2><Bars rows={d.byService.map((r) => ({ label: r.service === "help" ? ar.form.help : ar.services[r.service as keyof typeof ar.services]?.title ?? r.service, n: n(r.n) }))} /></section>
        <section className="adm-card"><h2>{A.insights.events}</h2><Bars rows={d.events.map((r) => ({ label: r.name, n: n(r.n) }))} /></section>
      </div>
    </>
  );
}
