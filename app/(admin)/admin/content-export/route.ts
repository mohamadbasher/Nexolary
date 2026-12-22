import { NextResponse } from "next/server";
import { currentStaff } from "@/server/auth";
import { getDb } from "@/server/db";
import { can } from "@/server/permissions";

export const dynamic = "force-dynamic";

/** Approved copy changes as JSON, for a developer to merge into content/*.ts after review. */
export async function GET() {
  const s = await currentStaff();
  if (!s || !can(s.role, "content.approve")) return new NextResponse(null, { status: 403 });
  const db = await getDb();
  const rows = await db.selectFrom("content_revision").select(["id", "locale", "key", "value", "approved_at"]).where("status", "=", "approved").orderBy("id").execute();
  return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), changes: rows }, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="nexolary-content-changes.json"', "Cache-Control": "no-store" },
  });
}
