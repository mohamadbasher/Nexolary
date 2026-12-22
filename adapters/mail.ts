import type { Kysely } from "kysely";
import type { DB } from "@/server/schema";

export type Mail = { to: string; subject: string; text: string };
export interface MailAdapter { name: string; send(m: Mail): Promise<void> }

/** Local sink: stores the message in the dev_mail table. Never leaves the machine. */
export function sinkAdapter(db: Kysely<DB>): MailAdapter {
  return {
    name: "sink",
    async send(m) {
      await db.insertInto("dev_mail").values({ to_addr: m.to, subject: m.subject, body: m.text }).execute();
    },
  };
}

/**
 * Resend adapter. Disabled unless MAIL_ADAPTER=resend AND MAIL_LIVE=1 AND RESEND_API_KEY
 * and MAIL_FROM are set — turning it on is an owner decision (docs/integrations.md).
 */
export function resendAdapter(): MailAdapter {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  return {
    name: "resend",
    async send(m) {
      if (!key || !from) throw new Error("mail_not_configured");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.text }),
      });
      if (!res.ok) throw new Error(`resend_${res.status}`);
    },
  };
}

export function pickMailAdapter(db: Kysely<DB>): MailAdapter | null {
  const kind = process.env.MAIL_ADAPTER || (process.env.VERCEL ? "none" : "sink");
  if (kind === "sink") return sinkAdapter(db);
  if (kind === "resend" && process.env.MAIL_LIVE === "1") return resendAdapter();
  return null;
}
