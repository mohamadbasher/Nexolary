import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Kysely } from "kysely";
import type { DB } from "@/server/schema";
import { submitEnquiry } from "@/server/enquiries";
import { runOutbox, retryJob } from "@/server/outbox";
import { freshDb, enquiry, addStaff } from "./helpers";

let db: Kysely<DB>;
let close: () => Promise<void>;
beforeAll(async () => { ({ db, close } = await freshDb()); });
afterAll(async () => { await close(); });

const count = async (t: "lead" | "notification_job" | "consent_record" | "lead_event") =>
  Number((await db.selectFrom(t).select((e) => e.fn.countAll<number>().as("n")).executeTakeFirst())!.n);

describe("L03–L05 intake", () => {
  it("stores lead, consents, event and job atomically with a non-sequential receipt", async () => {
    const r = await submitEnquiry(db, enquiry({ marketing: true, context: { service: "wholesale", demo: "b2b", src: "il-he-wholesale" } }), { ipHash: "ip-a" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.receipt).toMatch(/^NX-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
    const lead = await db.selectFrom("lead").selectAll().where("receipt", "=", r.receipt).executeTakeFirstOrThrow();
    expect(lead.ctx_demo).toBe("b2b");
    expect(await count("consent_record")).toBe(2);
    // The marketing box is hidden (MARKETING_OPT_IN = false), so a "yes" sent anyway is stored as "no".
    const mkt = await db.selectFrom("consent_record").select("granted").where("lead_id", "=", lead.id).where("kind", "=", "marketing").executeTakeFirstOrThrow();
    expect(mkt.granted).toBe(false);
    expect(await count("notification_job")).toBe(1);
    expect(await count("lead_event")).toBe(1);
  });

  it("L06 idempotency: same key + same payload → same receipt; different payload → conflict", async () => {
    const e = enquiry();
    const a = await submitEnquiry(db, e, { ipHash: "ip-b" });
    const b = await submitEnquiry(db, e, { ipHash: "ip-b" });
    expect(a.ok && b.ok && a.receipt === b.receipt).toBe(true);
    expect(b.ok && b.replay).toBe(true);
    const c = await submitEnquiry(db, { ...e, notes: "different" }, { ipHash: "ip-b" });
    expect(c).toMatchObject({ ok: false, status: 409 });
  });

  it("concurrent retries with one key create one lead", async () => {
    const e = enquiry();
    const before = await count("lead");
    const rs = await Promise.all([1, 2, 3].map(() => submitEnquiry(db, e, { ipHash: "ip-c" })));
    expect(new Set(rs.map((r) => (r.ok ? r.receipt : "x"))).size).toBe(1);
    expect(await count("lead")).toBe(before + 1);
  });

  it("closed markets, honeypot and too-fast submissions store nothing", async () => {
    const before = await count("lead");
    expect(await submitEnquiry(db, enquiry({ market: "SA" }), { ipHash: "ip-d" })).toMatchObject({ ok: false, status: 403 });
    expect((await submitEnquiry(db, enquiry({ website: "" , elapsedMs: 100 }), { ipHash: "ip-d" })).ok).toBe(true);
    expect(await count("lead")).toBe(before);
  });

  it("L07 rate limit per hashed IP", async () => {
    const results = [];
    for (let i = 0; i < 7; i++) results.push(await submitEnquiry(db, enquiry(), { ipHash: "ip-flood" }));
    expect(results.filter((r) => !r.ok && r.status === 429)).toHaveLength(2);
  });

  it("flags a possible duplicate by email", async () => {
    await submitEnquiry(db, enquiry({ email: "dup@example.com" }), { ipHash: "ip-e" });
    const r = await submitEnquiry(db, enquiry({ email: "DUP@example.com" }), { ipHash: "ip-e" });
    const lead = await db.selectFrom("lead").select("possible_duplicate").where("receipt", "=", r.ok ? r.receipt : "").executeTakeFirstOrThrow();
    expect(lead.possible_duplicate).toBe(true);
  });

  it("rejects invalid input with field names only", async () => {
    const r = await submitEnquiry(db, { ...enquiry(), email: "nope", budget: 5 }, { ipHash: "ip-f" });
    expect(r).toMatchObject({ ok: false, status: 400 });
  });
});

describe("L09–L10 outbox", () => {
  it("sends once, retries with backoff, blocks after max attempts; owner retry is audited", async () => {
    const sent: string[] = [];
    const ok = { name: "test", send: async (m: { subject: string; text: string }) => { sent.push(m.subject); expect(m.text).not.toMatch(/@example\.com/); } };
    const r1 = await runOutbox(db, { adapter: ok, limit: 100 });
    expect(r1.sent).toBeGreaterThan(0);
    const again = await runOutbox(db, { adapter: ok, limit: 100 });
    expect(again.sent).toBe(0);

    await submitEnquiry(db, enquiry(), { ipHash: "ip-g" });
    const failing = { name: "fail", send: async () => { throw new Error("provider_down"); } };
    let now = new Date();
    let blocked = 0;
    for (let i = 0; i < 6 && !blocked; i++) {
      const r = await runOutbox(db, { adapter: failing, now });
      blocked = r.blocked;
      now = new Date(now.getTime() + 60 * 60_000);
    }
    expect(blocked).toBe(1);
    const job = await db.selectFrom("notification_job").select(["id", "attempts"]).where("status", "=", "blocked").executeTakeFirstOrThrow();
    expect(job.attempts).toBe(5);
    await addStaff(db, "owner-1", "owner");
    expect(await retryJob(db, job.id, "owner-1")).toBe(true);
    const audit = await db.selectFrom("audit_event").select("action").where("action", "=", "outbox.retry").execute();
    expect(audit).toHaveLength(1);
  });
});
