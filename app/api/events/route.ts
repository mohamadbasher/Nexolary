import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/server/db";
import { sameOrigin } from "@/server/http";
import { EVENT_NAMES } from "@/lib/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The only dimension names an event may carry (see docs/events.md). */
const DIM_KEYS = ["locale", "market", "serviceId", "industryId", "demoId", "campaign", "channel", "variant", "page", "section", "source", "device"] as const;
const dimValue = z.string().max(40).regex(/^[A-Za-z0-9_-]*$/);

/** First-party, anonymous counts. Only allowlisted names and short dimensions; no identifiers, no IP, no cookies. */
const schema = z.object({
  name: z.enum(EVENT_NAMES),
  dims: z.partialRecord(z.enum(DIM_KEYS), dimValue),
}).strict();

/** Crawlers, link previews and automated browsers are not visitors. */
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|whatsapp|telegram|curl|wget|python|node-fetch|axios/i;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse(null, { status: 403 });
  if (BOT.test(req.headers.get("user-agent") || "")) return new NextResponse(null, { status: 204 });
  const text = await req.text();
  if (text.length > 1024) return new NextResponse(null, { status: 413 });
  let parsed;
  try { parsed = schema.safeParse(JSON.parse(text)); } catch { return new NextResponse(null, { status: 400 }); }
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const dims = parsed.data.dims;
  try {
    const db = await getDb();
    await db.insertInto("event").values({ name: parsed.data.name, locale: dims.locale ?? null, dims: JSON.stringify(dims) }).execute();
  } catch { /* analytics must never break the site */ }
  return new NextResponse(null, { status: 204 });
}
