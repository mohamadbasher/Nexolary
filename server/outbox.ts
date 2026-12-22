import { sql, type Kysely } from "kysely";
import type { DB } from "./schema";
import { pickMailAdapter, type MailAdapter } from "@/adapters/mail";

const LEASE_MS = 60_000;
const backoff = (attempt: number) => Math.min(30 * 60_000, 30_000 * 2 ** (attempt - 1));

/**
 * Processes due notification jobs. Each job is leased with FOR UPDATE SKIP LOCKED so
 * two workers never send the same job. Failures retry with backoff up to max_attempts,
 * then the job is "blocked" and shown to the owner, who can retry it (audited).
 * The message holds no customer details — only the receipt and a link to the admin.
 */
export async function runOutbox(db: Kysely<DB>, opts: { adapter?: MailAdapter | null; limit?: number; now?: Date } = {}) {
  const adapter = opts.adapter === undefined ? pickMailAdapter(db) : opts.adapter;
  const now = opts.now ?? new Date();
  const to = process.env.OWNER_NOTIFY_EMAIL || "owner@nexolary.local";
  const adminUrl = (process.env.BETTER_AUTH_URL || "http://localhost:3400") + "/admin/leads/";
  const result = { sent: 0, retried: 0, blocked: 0 };

  for (let i = 0; i < (opts.limit ?? 20); i++) {
    const job = await db.transaction().execute(async (tx) => {
      const row = await tx.selectFrom("notification_job")
        .selectAll()
        .where("status", "in", ["queued", "retry", "sending"])
        .where("next_at", "<=", now)
        .where((w) => w.or([w("lease_until", "is", null), w("lease_until", "<", now)]))
        .orderBy("next_at").limit(1)
        .forUpdate().skipLocked()
        .executeTakeFirst();
      if (!row) return null;
      await tx.updateTable("notification_job")
        .set({ status: "sending", lease_until: new Date(now.getTime() + LEASE_MS), attempts: sql`attempts + 1` })
        .where("id", "=", row.id).execute();
      return { ...row, attempts: row.attempts + 1 };
    });
    if (!job) break;

    const lead = await db.selectFrom("lead").select(["receipt", "id"]).where("id", "=", job.lead_id).executeTakeFirst();
    try {
      if (!adapter) throw new Error("no_mail_adapter");
      await adapter.send({
        to,
        subject: `New enquiry ${lead?.receipt ?? ""}`,
        text: `A new enquiry was saved (${lead?.receipt}). Open it in the admin: ${adminUrl}${job.lead_id}`,
      });
      await db.updateTable("notification_job").set({ status: "sent", sent_at: now, lease_until: null, last_error: null }).where("id", "=", job.id).execute();
      await db.insertInto("lead_event").values({ lead_id: job.lead_id, actor: null, kind: "notified", detail: JSON.stringify({ adapter: adapter.name }) }).execute();
      result.sent++;
    } catch (err) {
      const msg = err instanceof Error ? err.message.slice(0, 200) : "error";
      const blocked = job.attempts >= job.max_attempts || msg === "no_mail_adapter";
      await db.updateTable("notification_job").set({
        status: blocked ? "blocked" : "retry", lease_until: null, last_error: msg,
        next_at: new Date(now.getTime() + backoff(job.attempts)),
      }).where("id", "=", job.id).execute();
      if (blocked) result.blocked++; else result.retried++;
    }
  }
  return result;
}

/** Owner action: put a blocked job back in the queue. Audited. */
export async function retryJob(db: Kysely<DB>, jobId: string, actor: string) {
  const r = await db.updateTable("notification_job")
    .set({ status: "queued", next_at: new Date(), attempts: 0, last_error: null, lease_until: null })
    .where("id", "=", jobId).where("status", "=", "blocked").executeTakeFirst();
  if (Number(r.numUpdatedRows) === 0) return false;
  await db.insertInto("audit_event").values({ actor, action: "outbox.retry", target: `job:${jobId}`, detail: "{}" }).execute();
  return true;
}
