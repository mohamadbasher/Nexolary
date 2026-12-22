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
  const I = A.insights;
  const v = d.visits;
  const pageLabel = (k: string) => {
    const [kind, ...rest] = k.split("-");
    const slug = rest.join("-");
    if (kind === "service" && slug in ar.services) return `${ar.nav.services}: ${ar.services[slug as keyof typeof ar.services].title}`;
    if (kind === "industry" && slug in ar.industries) return `${ar.nav.industries}: ${ar.industries[slug as keyof typeof ar.industries].title}`;
    if (kind === "demo" && slug in ar.demos) return `${ar.nav.demos}: ${ar.demos[slug as keyof typeof ar.demos].title}`;
    const plain: Record<string, string> = {
      home: ar.nav.home, services: ar.nav.services, industries: ar.nav.industries, demos: ar.nav.demos, about: ar.nav.about,
      process: ar.nav.process, contact: ar.nav.contact, privacy: ar.footer.privacy, terms: ar.footer.terms, accessibility: ar.footer.accessibility,
    };
    return plain[k] ?? k;
  };
  const pct = (x: number) => (v.homeViews ? `${Math.round((x / v.homeViews) * 100)}%` : "—");
  return (
    <>
      <h1>{I.title}</h1>
      <p className="adm-intro">{I.intro}</p>
      <h2 className="adm-sub">{I.visitsTitle}</h2>
      <p className="hint">{I.visitsIntro}</p>
      <div className="adm-kpis">
        <div className="adm-card"><span className="k">{I.total}</span><strong className="num">{suppress(v.total)}</strong></div>
        <div className="adm-card"><span className="k">{I.home}</span><strong className="num">{suppress(v.homeViews)}</strong></div>
      </div>
      <div className="adm-grid">
        <section className="adm-card"><h2>{I.pages}</h2><Bars rows={v.pages.map((r) => ({ label: pageLabel(r.k), n: r.n }))} /></section>
        <section className="adm-card">
          <h2>{I.sections}</h2>
          <p className="hint">{I.sectionsHint}</p>
          <div className="adm-bars">
            {v.sections.map((r) => (
              <div className="r" key={r.k}>
                <span>{I.section[r.k] ?? r.k}</span>
                <span className="b" aria-hidden="true"><span style={{ width: v.homeViews ? `${Math.min(100, Math.round((r.n / v.homeViews) * 100))}%` : "0%" }} /></span>
                <strong className="num">{v.homeViews >= 5 ? pct(r.n) : suppress(r.n)}</strong>
              </div>
            ))}
            {!v.sections.length && <p className="hint">—</p>}
          </div>
        </section>
        <section className="adm-card"><h2>{I.sources}</h2><Bars rows={v.sources.map((r) => ({ label: I.source[r.k] ?? r.k, n: r.n }))} /></section>
        <section className="adm-card"><h2>{I.devices}</h2><Bars rows={v.devices.map((r) => ({ label: I.device[r.k] ?? r.k, n: r.n }))} /></section>
        <section className="adm-card"><h2>{I.channels}</h2><Bars rows={v.channels.map((r) => ({ label: I.channel[r.k] ?? r.k, n: r.n }))} /></section>
        <section className="adm-card"><h2>{I.buttons}</h2><Bars rows={v.buttons.map((r) => ({ label: r.k === "float" ? I.floatBtn : I.inlineBtn, n: r.n }))} /></section>
      </div>
      <div className="adm-grid" style={{ marginTop: 20 }}>
        <section className="adm-card"><h2>{A.insights.stage}</h2><Bars rows={d.byStage.map((r) => ({ label: A.stages[r.stage], n: n(r.n) }))} /></section>
        <section className="adm-card"><h2>{A.insights.market}</h2><Bars rows={d.byMarket.map((r) => ({ label: ar.markets[r.market as keyof typeof ar.markets] ?? r.market, n: n(r.n) }))} /></section>
        <section className="adm-card"><h2>{A.insights.service}</h2><Bars rows={d.byService.map((r) => ({ label: r.service === "help" ? ar.form.help : ar.services[r.service as keyof typeof ar.services]?.title ?? r.service, n: n(r.n) }))} /></section>
        <section className="adm-card"><h2>{A.insights.events}</h2><Bars rows={d.events.map((r) => ({ label: r.name, n: n(r.n) }))} /></section>
      </div>
    </>
  );
}
