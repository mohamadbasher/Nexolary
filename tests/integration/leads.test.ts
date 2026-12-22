import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Kysely } from "kysely";
import type { DB } from "@/server/schema";
import { submitEnquiry } from "@/server/enquiries";
import { addNote, assignLead, changeStage, getLead, listLeads, setNextAction } from "@/server/leads";
import { freshDb, enquiry, addStaff } from "./helpers";

let db: Kysely<DB>;
let close: () => Promise<void>;
let leadId = "";
const owner = { userId: "o1", role: "owner" as const };
const sales = { userId: "s1", role: "sales" as const };
const sales2 = { userId: "s2", role: "sales" as const };
const analyst = { userId: "a1", role: "analyst" as const };

beforeAll(async () => {
  ({ db, close } = await freshDb());
  await addStaff(db, "o1", "owner");
  await addStaff(db, "s1", "sales");
  await addStaff(db, "s2", "sales");
  await addStaff(db, "a1", "analyst");
  const r = await submitEnquiry(db, enquiry(), { ipHash: "x" });
  leadId = (await db.selectFrom("lead").select("id").where("receipt", "=", r.ok ? r.receipt : "").executeTakeFirstOrThrow()).id;
});
afterAll(async () => { await close(); });

const version = async () => (await db.selectFrom("lead").select("version").where("id", "=", leadId).executeTakeFirstOrThrow()).version;

describe("A02–A06 lead workflow", () => {
  it("unassigned leads are invisible to sales and analysts", async () => {
    expect((await listLeads(db, sales, {})).total).toBe(0);
    expect(await getLead(db, sales, leadId)).toBeNull();
    expect(await getLead(db, analyst, leadId)).toBeNull();
    expect((await listLeads(db, owner, {})).total).toBe(1);
  });
  it("only the owner assigns; assignment is audited", async () => {
    expect(await assignLead(db, sales, leadId, await version(), "s1")).toEqual({ ok: false, error: "forbidden" });
    expect(await assignLead(db, owner, leadId, await version(), "a1")).toEqual({ ok: false, error: "invalid" });
    expect(await assignLead(db, owner, leadId, await version(), "s1")).toEqual({ ok: true });
    expect((await listLeads(db, sales, {})).total).toBe(1);
    expect(await getLead(db, sales2, leadId)).toBeNull();
  });
  it("enforces transitions, reasons and optimistic locking", async () => {
    const v = await version();
    expect(await changeStage(db, sales, leadId, v, "won", "")).toEqual({ ok: false, error: "invalid" });
    expect(await changeStage(db, sales, leadId, v, "contacted", "")).toEqual({ ok: true });
    expect(await changeStage(db, sales, leadId, v, "qualified", "")).toEqual({ ok: false, error: "conflict" });
    expect(await changeStage(db, sales, leadId, await version(), "lost", "")).toEqual({ ok: false, error: "invalid" });
    expect(await changeStage(db, sales, leadId, await version(), "lost", "No budget this year")).toEqual({ ok: true });
    expect(await changeStage(db, sales, leadId, await version(), "contacted", "They called back")).toEqual({ ok: false, error: "invalid" });
    expect(await changeStage(db, owner, leadId, await version(), "contacted", "They called back")).toEqual({ ok: true });
  });
  it("notes and next actions land on the timeline", async () => {
    expect(await addNote(db, sales2, leadId, "not mine")).toEqual({ ok: false, error: "forbidden" });
    expect(await addNote(db, sales, leadId, "Waiting for stock list")).toEqual({ ok: true });
    expect(await setNextAction(db, sales, leadId, await version(), "Call back", "2027-01-05T10:00")).toEqual({ ok: true });
    const d = (await getLead(db, owner, leadId))!;
    expect(d.notes).toHaveLength(1);
    expect(d.events.map((e) => e.kind)).toEqual(["created", "assigned", "stage", "stage", "stage", "next_action"]);
  });
  it("A05 due sort puts the nearest next action first and leads without one last", async () => {
    const r = await submitEnquiry(db, enquiry(), { ipHash: "y" });
    const newest = (await db.selectFrom("lead").select("id").where("receipt", "=", r.ok ? r.receipt : "").executeTakeFirstOrThrow()).id;
    expect((await listLeads(db, owner, {})).rows[0].id).toBe(newest);
    const due = await listLeads(db, owner, { sort: "due" });
    expect(due.rows[0].id).toBe(leadId);
    expect(due.rows.at(-1)!.id).toBe(newest);
  });
});
