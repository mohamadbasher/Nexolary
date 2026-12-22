import { after, NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { hashIp, submitEnquiry } from "@/server/enquiries";
import { runOutbox } from "@/server/outbox";
import { MAX_BODY_BYTES } from "@/features/enquiry/schema";
import { sameOrigin, clientIp } from "@/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ code: "forbidden" }, 403);
  if (!(req.headers.get("content-type") || "").includes("application/json")) return json({ code: "unsupported" }, 415);
  const text = await req.text();
  if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) return json({ code: "too_large" }, 413);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return json({ code: "invalid", fields: ["form"] }, 400); }

  try {
    const db = await getDb();
    const r = await submitEnquiry(db, body, { ipHash: hashIp(clientIp(req)) });
    if (!r.ok) return json(r.code === "invalid" ? { code: r.code, fields: r.fields } : { code: r.code }, r.status);
    // Notify after the response; the cron route is the safety net.
    if (!("discarded" in r)) after(async () => { try { await runOutbox(db, { limit: 3 }); } catch { /* retried by cron */ } });
    return json({ receipt: r.receipt }, r.replay ? 200 : 201);
  } catch (err) {
    console.error("[enquiries] save failed", err instanceof Error ? err.message : "error");
    return json({ code: "unavailable" }, 503);
  }
}
