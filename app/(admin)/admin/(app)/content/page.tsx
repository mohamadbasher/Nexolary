import { redirect } from "next/navigation";
import { requireStaff } from "@/server/auth";
import { getDb } from "@/server/db";
import { can } from "@/server/permissions";
import { getDict } from "@/content";
import { LOCALES, isLocale } from "@/lib/i18n";
import { readPath } from "@/lib/content-guard";
import { A } from "../../strings";
import { proposeContentAction, reviewContentAction } from "../../actions";

export default async function Content({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const s = await requireStaff();
  if (!can(s.role, "content.draft")) redirect("/admin?err=forbidden");
  const sp = await searchParams;
  const db = await getDb();
  const revs = await db.selectFrom("content_revision").leftJoin("staff", "staff.user_id", "content_revision.author")
    .select(["content_revision.id", "locale", "key", "value", "status", "author", "staff.display_name", "content_revision.created_at"])
    .orderBy("content_revision.created_at", "desc").limit(50).execute();
  const err = sp.err === "price" ? A.content.price : sp.err === "self" ? A.content.self : sp.err ? A.content.badKey : null;
  return (
    <>
      <h1>{A.content.title}</h1>
      <p className="adm-intro">{A.content.intro}</p>
      {sp.ok && <p className="adm-flash ok">{A.lead.done}</p>}
      {err && <p className="adm-flash bad" role="alert">{err}</p>}
      <div className="adm-grid">
        <section className="adm-card">
          <form action={proposeContentAction} className="form" style={{ gap: 12 }}>
            <div className="row-2">
              <div className="field"><label htmlFor="key">{A.content.key}</label><input id="key" name="key" className="input ltr" required pattern="[A-Za-z0-9_.\-]+" /></div>
              <div className="field"><label htmlFor="locale">{A.content.locale}</label>
                <select id="locale" name="locale" className="select">{LOCALES.map((l) => <option key={l} value={l}>{l}</option>)}</select></div>
            </div>
            <div className="field"><label htmlFor="value">{A.content.value}</label><textarea id="value" name="value" className="textarea" rows={3} maxLength={2000} required /></div>
            <button className="btn btn-pine btn-sm" style={{ justifySelf: "start" }}>{A.content.propose}</button>
          </form>
        </section>
        <section className="adm-card">
          {/* A file download from a route handler, not a page navigation. */}
          <a className="btn btn-outline btn-sm" href="/admin/content-export" download style={{ justifySelf: "start" }}>{A.content.export}</a>
        </section>
      </div>
      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        {revs.length === 0 && <p className="adm-card">{A.content.empty}</p>}
        {revs.map((r) => {
          const cur = isLocale(r.locale) ? readPath(getDict(r.locale), r.key) : undefined;
          return (
            <article className="adm-card" key={r.id}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <span className={`chip ${r.status === "approved" ? "chip-ok" : r.status === "draft" ? "chip-warn" : "chip-plain"}`}>{A.content.st[r.status]}</span>
                <code className="adm-mono">{r.locale}:{r.key}</code><span className="hint">{r.display_name}</span>
              </div>
              <p className="hint">{A.content.current}: <span lang={r.locale}>{cur}</span></p>
              <p lang={r.locale}><strong>{r.value}</strong></p>
              {can(s.role, "content.approve") && r.status !== "rolled_back" && (
                <form action={reviewContentAction} style={{ display: "flex", gap: 8 }}>
                  <input type="hidden" name="id" value={r.id} />
                  {r.status === "draft" && <button name="op" value="approve" className="btn btn-pine btn-sm" disabled={r.author === s.userId}>{A.content.approve}</button>}
                  <button name="op" value="rollback" className="btn btn-outline btn-sm">{A.content.rollback}</button>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
