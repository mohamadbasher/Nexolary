import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/server/db";
import { sameOrigin } from "@/server/http";
import { EVENT_NAMES } from "@/lib/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** First-party, consent-gated analytics. Only allowlisted names and short dimensions; no identifiers. */
const schema = z.object({
  name: z.enum(EVENT_NAMES),
  dims: z.record(z.string().regex(/^[a-zA-Z]{1,20}$/), z.string().max(40).regex(/^[A-Za-z0-9_-]*$/)).refine((d) => Object.keys(d).length <= 6),
}).strict();

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse(null, { status: 403 });
  const text = await req.text();
  if (text.length > 1024) return new NextResponse(null, { status: 413 });
  let parsed;
  try { parsed = schema.safeParse(JSON.parse(text)); } catch { return new NextResponse(null, { status: 400 }); }
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  try {
    const db = await getDb();
    await db.insertInto("event").values({ name: parsed.data.name, locale: parsed.data.dims.locale ?? null, dims: JSON.stringify(parsed.data.dims) }).execute();
  } catch { /* analytics must never break the site */ }
  return new NextResponse(null, { status: 204 });
}
