import { NextResponse } from "next/server";
import { sql } from "kysely";
import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/server/db";
import { runOutbox } from "@/server/outbox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") || "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function GET(req: Request) {
  if (!authorized(req)) return new NextResponse(null, { status: 401 });
  const db = await getDb();
  const result = await runOutbox(db);
  // Retention: anonymous visit counts are kept for about 13 months, then deleted.
  const purged = await db.deleteFrom("event").where("day", "<", sql<string>`current_date - 400`).executeTakeFirst();
  return NextResponse.json({ ...result, eventsPurged: Number(purged.numDeletedRows) }, { headers: { "Cache-Control": "no-store" } });
}
