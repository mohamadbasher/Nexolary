import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sql, type Kysely } from "kysely";
import type { DB } from "./schema";
import { MARKETING_OPT_IN } from "@/lib/features";
import { enquirySchema, marketOpen, normalizePhone, MIN_FILL_MS, type Enquiry } from "@/features/enquiry/schema";

export const CONSENT_TEXT_VERSION = "privacy-draft-2026-12";

export type IntakeResult =
  | { ok: true; receipt: string; replay: boolean }
  | { ok: false; status: 400; code: "invalid"; fields: string[] }
  | { ok: false; status: 403; code: "closed" }
  | { ok: false; status: 409; code: "conflict" }
  | { ok: false; status: 429; code: "throttled" }
  | { ok: true; receipt: string; replay: false; discarded: true };

/** Non-sequential reference like NX-7KQ2-M9TD (no 0/O/1/I). */
export function newReceipt(): string {
  const A = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const b = randomBytes(8);
  const c = Array.from(b, (x) => A[x % A.length]).join("");
  return `NX-${c.slice(0, 4)}-${c.slice(4, 8)}`;
}

/** Stable hash of the meaningful payload (attempt key, timing and honeypot excluded). */
export function payloadHash(e: Enquiry): string {
  const rest = Object.fromEntries(Object.entries(e).filter(([k]) => !["attemptKey", "elapsedMs", "website"].includes(k)));
  const norm = JSON.stringify(rest, Object.keys(rest).sort());
  return createHash("sha256").update(JSON.stringify(rest)).update(norm).digest("hex");
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || "nx-local-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

const LIMIT = { perWindow: 5, windowMinutes: 10 };

/** Fixed-window counter keyed by a hashed IP. Returns false when over the limit. */
export async function allowIntake(db: Kysely<DB>, ipHash: string, now = new Date()): Promise<boolean> {
  const windowAt = new Date(Math.floor(now.getTime() / (LIMIT.windowMinutes * 60_000)) * LIMIT.windowMinutes * 60_000);
  const row = await db
    .insertInto("intake_throttle")
    .values({ bucket: `enq:${ipHash}`, window_at: windowAt, hits: 1 })
    .onConflict((oc) => oc.columns(["bucket", "window_at"]).doUpdateSet({ hits: sql`intake_throttle.hits + 1` }))
    .returning("hits")
    .executeTakeFirst();
  // Housekeeping: old windows are not needed.
  await db.deleteFrom("intake_throttle").where("window_at", "<", new Date(now.getTime() - 24 * 3600_000)).execute();
  return (row?.hits ?? 1) <= LIMIT.perWindow;
}

/**
 * Validates and stores one enquiry atomically: lead + consent records + first
 * timeline event + notification job, in one transaction. Same attempt key and
 * same payload returns the original receipt; same key with a different payload is 409.
 */
export async function submitEnquiry(db: Kysely<DB>, raw: unknown, ctx: { ipHash: string; now?: Date }): Promise<IntakeResult> {
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "form")))];
    return { ok: false, status: 400, code: "invalid", fields };
  }
  const e = parsed.data;
  if (!marketOpen(e.market)) return { ok: false, status: 403, code: "closed" };

  // Bots: honeypot filled or impossibly fast. Answer like success, store nothing.
  if (e.website || e.elapsedMs < MIN_FILL_MS) return { ok: true, receipt: newReceipt(), replay: false, discarded: true };

  const hash = payloadHash(e);
  const prior = await db.selectFrom("lead").select(["receipt", "payload_hash"]).where("attempt_key", "=", e.attemptKey).executeTakeFirst();
  if (prior) return prior.payload_hash === hash ? { ok: true, receipt: prior.receipt, replay: true } : { ok: false, status: 409, code: "conflict" };

  if (!(await allowIntake(db, ctx.ipHash, ctx.now))) return { ok: false, status: 429, code: "throttled" };

  const phone = normalizePhone(e.callingCode, e.phone) ?? "";
  const email = e.email.toLowerCase();
  const id = randomUUID();
  const receipt = newReceipt();

  try {
    await db.transaction().execute(async (tx) => {
      const since = new Date((ctx.now ?? new Date()).getTime() - 30 * 24 * 3600_000);
      const dupe = email || phone
        ? await tx.selectFrom("lead").select("id")
            .where((w) => w.or([
              ...(email ? [w(sql<string>`lower(email)`, "=", email)] : []),
              ...(phone ? [w("phone_e164", "=", phone)] : []),
            ]))
            .where("created_at", ">", since)
            .limit(1).executeTakeFirst()
        : undefined;

      await tx.insertInto("lead").values({
        id, receipt, attempt_key: e.attemptKey, payload_hash: hash, locale: e.locale, reply_language: e.replyLanguage, market: e.market,
        name: e.name, company: e.company, service: e.service, channel: e.channel, email, phone_e164: phone, tools: e.tools, notes: e.notes,
        contact_time: e.contactTime, timezone: e.timezone, ctx_service: e.context.service ?? null, ctx_demo: e.context.demo ?? null,
        ctx_industry: e.context.industry ?? null, ctx_src: e.context.src ?? null, possible_duplicate: Boolean(dupe), updated_at: new Date(),
      }).execute();
      await tx.insertInto("consent_record").values([
        { lead_id: id, kind: "privacy_ack", granted: true, text_version: CONSENT_TEXT_VERSION, locale: e.locale },
        { lead_id: id, kind: "marketing", granted: MARKETING_OPT_IN && e.marketing, text_version: CONSENT_TEXT_VERSION, locale: e.locale },
      ]).execute();
      await tx.insertInto("lead_event").values({ lead_id: id, actor: null, kind: "created", detail: JSON.stringify({ receipt, duplicate: Boolean(dupe) }) }).execute();
      await tx.insertInto("notification_job").values({ lead_id: id, kind: "new_lead_owner", next_at: new Date() }).execute();
      await tx.insertInto("event").values({ name: "lead_saved", locale: e.locale, dims: JSON.stringify({ market: e.market, service: e.service }) }).execute();
    });
  } catch (err) {
    // A concurrent retry with the same key won the race: answer like a replay.
    const again = await db.selectFrom("lead").select(["receipt", "payload_hash"]).where("attempt_key", "=", e.attemptKey).executeTakeFirst();
    if (again) return again.payload_hash === hash ? { ok: true, receipt: again.receipt, replay: true } : { ok: false, status: 409, code: "conflict" };
    throw err;
  }
  return { ok: true, receipt, replay: false };
}
