import { PGlite } from "@electric-sql/pglite";
import { Kysely, PGliteDialect } from "kysely";
import type { DB } from "@/server/schema";
import { migrate } from "@/server/migrate";

export async function freshDb() {
  const pglite = new PGlite();
  await pglite.waitReady;
  const dialect = new PGliteDialect({ pglite });
  const db = new Kysely<DB>({ dialect });
  await migrate(db, dialect);
  return { db, dialect, close: () => db.destroy() };
}

let n = 0;
export function enquiry(over: Record<string, unknown> = {}) {
  n++;
  return {
    attemptKey: `attempt-key-${Date.now()}-${n}-xxxx`, locale: "he", name: `Sample ${n}`, market: "IL", service: "wholesale",
    channel: "email", email: `s${n}@example.com`, replyLanguage: "he", timezone: "Asia/Jerusalem", ack: true, elapsedMs: 6000, ...over,
  };
}

export async function addStaff(db: Kysely<DB>, id: string, role: "owner" | "sales" | "editor" | "analyst") {
  await db.insertInto("user" as never).values({ id, name: id, email: `${id}@test.local`, emailVerified: true, createdAt: new Date(), updatedAt: new Date() } as never).execute();
  await db.insertInto("staff").values({ user_id: id, role, display_name: id }).execute();
}
