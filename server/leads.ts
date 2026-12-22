import { sql, type Kysely } from "kysely";
import type { DB, Role, Stage } from "./schema";
import { allowedTransitions, canSeeLead, transitionNeeds, can } from "./permissions";

export type Actor = { userId: string; role: Role };
export type LeadFilter = { stage?: Stage | "open"; market?: string; service?: string; assignee?: string; q?: string; page?: number; sort?: "new" | "due" };
export const PAGE_SIZE = 20;

export async function listLeads(db: Kysely<DB>, actor: Actor, f: LeadFilter) {
  let q = db.selectFrom("lead").leftJoin("staff", "staff.user_id", "lead.assignee");
  if (!can(actor.role, "leads.viewAll")) q = q.where("lead.assignee", "=", actor.userId);
  if (f.stage === "open") q = q.where("lead.stage", "not in", ["won", "lost"]);
  else if (f.stage) q = q.where("lead.stage", "=", f.stage);
  if (f.market) q = q.where("lead.market", "=", f.market);
  if (f.service) q = q.where("lead.service", "=", f.service);
  if (f.assignee === "none") q = q.where("lead.assignee", "is", null);
  else if (f.assignee) q = q.where("lead.assignee", "=", f.assignee);
  if (f.q) {
    const like = `%${f.q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    q = q.where((w) => w.or([w("lead.name", "ilike", like), w("lead.company", "ilike", like), w("lead.receipt", "ilike", like), w("lead.email", "ilike", like)]));
  }
  const page = Math.max(1, f.page ?? 1);
  const total = Number((await q.select((e) => e.fn.countAll<number>().as("n")).executeTakeFirst())?.n ?? 0);
  const rows = await q
    .select(["lead.id", "lead.receipt", "lead.name", "lead.company", "lead.market", "lead.service", "lead.channel", "lead.stage",
      "lead.next_action", "lead.next_action_at", "lead.possible_duplicate", "lead.created_at", "lead.assignee", "staff.display_name as assignee_name"])
    .$if(f.sort === "due", (b) => b.orderBy(sql`lead.next_action_at asc nulls last`))
    .orderBy("lead.created_at", "desc").limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE).execute();
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getLead(db: Kysely<DB>, actor: Actor, id: string) {
  const lead = await db.selectFrom("lead").selectAll().where("id", "=", id).executeTakeFirst();
  if (!lead || !canSeeLead(actor.role, actor.userId, lead.assignee)) return null;
  const [events, notes, consents, jobs] = await Promise.all([
    db.selectFrom("lead_event").leftJoin("staff", "staff.user_id", "lead_event.actor")
      .select(["lead_event.id", "lead_event.kind", "lead_event.detail", "lead_event.created_at", "staff.display_name"])
      .where("lead_id", "=", id).orderBy("lead_event.created_at", "asc").execute(),
    db.selectFrom("lead_note").innerJoin("staff", "staff.user_id", "lead_note.author")
      .select(["lead_note.id", "lead_note.body", "lead_note.created_at", "staff.display_name"])
      .where("lead_id", "=", id).orderBy("lead_note.created_at", "asc").execute(),
    db.selectFrom("consent_record").selectAll().where("lead_id", "=", id).execute(),
    db.selectFrom("notification_job").select(["id", "status", "attempts", "last_error"]).where("lead_id", "=", id).execute(),
  ]);
  return { lead, events, notes, consents, jobs };
}

export type MutationResult = { ok: true } | { ok: false; error: "forbidden" | "conflict" | "invalid" | "not_found" };

async function guard(db: Kysely<DB>, actor: Actor, id: string, version: number) {
  const lead = await db.selectFrom("lead").select(["id", "stage", "assignee", "version"]).where("id", "=", id).executeTakeFirst();
  if (!lead) return { error: "not_found" as const };
  if (!can(actor.role, "leads.edit") || !canSeeLead(actor.role, actor.userId, lead.assignee)) return { error: "forbidden" as const };
  if (lead.version !== version) return { error: "conflict" as const };
  return { lead };
}

/** Optimistic update: only applies when the version the user saw is still current. */
async function bump(db: Kysely<DB>, id: string, version: number, set: Record<string, unknown>) {
  const r = await db.updateTable("lead").set({ ...set, version: sql`version + 1`, updated_at: new Date() } as never)
    .where("id", "=", id).where("version", "=", version).executeTakeFirst();
  return Number(r.numUpdatedRows) === 1;
}

export async function changeStage(db: Kysely<DB>, actor: Actor, id: string, version: number, to: Stage, note: string): Promise<MutationResult> {
  const g = await guard(db, actor, id, version);
  if ("error" in g) return { ok: false, error: g.error! };
  const from = g.lead.stage as Stage;
  if (!allowedTransitions(from, actor.role).includes(to)) return { ok: false, error: "invalid" };
  const needs = transitionNeeds(from, to);
  if (needs && note.trim().length < 3) return { ok: false, error: "invalid" };
  if (note.length > 500) return { ok: false, error: "invalid" };
  return db.transaction().execute(async (tx) => {
    if (!(await bump(tx, id, version, { stage: to }))) return { ok: false, error: "conflict" } as const;
    await tx.insertInto("lead_event").values({ lead_id: id, actor: actor.userId, kind: "stage", detail: JSON.stringify({ from, to, note: note.trim() || undefined }) }).execute();
    return { ok: true } as const;
  });
}

export async function assignLead(db: Kysely<DB>, actor: Actor, id: string, version: number, assignee: string | null): Promise<MutationResult> {
  if (!can(actor.role, "leads.assign")) return { ok: false, error: "forbidden" };
  const g = await guard(db, actor, id, version);
  if ("error" in g) return { ok: false, error: g.error! };
  if (assignee) {
    const s = await db.selectFrom("staff").select(["role", "active"]).where("user_id", "=", assignee).executeTakeFirst();
    if (!s || !s.active || !(s.role === "sales" || s.role === "owner")) return { ok: false, error: "invalid" };
  }
  return db.transaction().execute(async (tx) => {
    if (!(await bump(tx, id, version, { assignee }))) return { ok: false, error: "conflict" } as const;
    await tx.insertInto("lead_event").values({ lead_id: id, actor: actor.userId, kind: "assigned", detail: JSON.stringify({ to: assignee }) }).execute();
    await tx.insertInto("audit_event").values({ actor: actor.userId, action: "lead.assign", target: `lead:${id}`, detail: JSON.stringify({ to: assignee }) }).execute();
    return { ok: true } as const;
  });
}

export async function setNextAction(db: Kysely<DB>, actor: Actor, id: string, version: number, text: string, at: string | null): Promise<MutationResult> {
  const g = await guard(db, actor, id, version);
  if ("error" in g) return { ok: false, error: g.error! };
  if (text.length > 200) return { ok: false, error: "invalid" };
  const when = at ? new Date(at) : null;
  if (when && Number.isNaN(when.getTime())) return { ok: false, error: "invalid" };
  return db.transaction().execute(async (tx) => {
    if (!(await bump(tx, id, version, { next_action: text.trim(), next_action_at: when }))) return { ok: false, error: "conflict" } as const;
    await tx.insertInto("lead_event").values({ lead_id: id, actor: actor.userId, kind: "next_action", detail: JSON.stringify({ text: text.trim(), at: when?.toISOString() ?? null }) }).execute();
    return { ok: true } as const;
  });
}

export async function addNote(db: Kysely<DB>, actor: Actor, id: string, body: string): Promise<MutationResult> {
  const lead = await db.selectFrom("lead").select(["assignee"]).where("id", "=", id).executeTakeFirst();
  if (!lead) return { ok: false, error: "not_found" };
  if (!can(actor.role, "leads.edit") || !canSeeLead(actor.role, actor.userId, lead.assignee)) return { ok: false, error: "forbidden" };
  const text = body.trim();
  if (!text || text.length > 4000) return { ok: false, error: "invalid" };
  await db.insertInto("lead_note").values({ lead_id: id, author: actor.userId, body: text }).execute();
  return { ok: true };
}

/** Aggregates for owner/analyst. Small cells are suppressed in the view. */
export async function insights(db: Kysely<DB>) {
  const byStage = await db.selectFrom("lead").select(["stage", (e) => e.fn.countAll<number>().as("n")]).groupBy("stage").execute();
  const byMarket = await db.selectFrom("lead").select(["market", (e) => e.fn.countAll<number>().as("n")]).groupBy("market").execute();
  const byService = await db.selectFrom("lead").select(["service", (e) => e.fn.countAll<number>().as("n")]).groupBy("service").orderBy("n", "desc").execute();
  const events = await db.selectFrom("event").select(["name", (e) => e.fn.countAll<number>().as("n")])
    .where("day", ">=", sql<string>`current_date - 30`).groupBy("name").execute();
  return { byStage, byMarket, byService, events, visits: await visitStats(db) };
}

/** Anonymous visit counts for the last 30 days, grouped by one dimension of one event. */
async function countBy(db: Kysely<DB>, name: string, dim: string, limit = 20) {
  const rows = await db.selectFrom("event")
    .select([sql<string>`coalesce(dims->>${dim}, '-')`.as("k"), (e) => e.fn.countAll<number>().as("n")])
    .where("name", "=", name).where("day", ">=", sql<string>`current_date - 30`)
    .groupBy(sql`1`).orderBy("n", "desc").limit(limit).execute();
  return rows.map((r) => ({ k: String(r.k), n: Number(r.n) }));
}

/** What the owner wants to know: how many visits, where from, which pages, how far down the home page, which contact buttons. */
export async function visitStats(db: Kysely<DB>) {
  const [pages, devices, sources, sections, channels, buttons] = await Promise.all([
    countBy(db, "page_view", "page"),
    countBy(db, "page_view", "device"),
    countBy(db, "page_view", "source"),
    countBy(db, "section_view", "section"),
    countBy(db, "contact_click", "channel"),
    countBy(db, "contact_click", "variant"),
  ]);
  const all = await db.selectFrom("event").select((e) => e.fn.countAll<number>().as("n"))
    .where("name", "=", "page_view").where("day", ">=", sql<string>`current_date - 30`).executeTakeFirst();
  const total = Number(all?.n ?? 0);
  const homeViews = pages.find((r) => r.k === "home")?.n ?? 0;
  return { total, homeViews, pages, devices, sources: sources.filter((r) => r.k !== "-"), sections, channels, buttons };
}
