import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { LOCALES } from "@/lib/i18n";
import { MARKET_CODES, MARKETS, TIMEZONES } from "@/content/markets";
import { DEMO_IDS, INDUSTRY_SLUGS, SERVICES } from "@/content/catalog";

export const MAX_BODY_BYTES = 8 * 1024;
export const MIN_FILL_MS = 2500;

const SERVICE_SLUGS = SERVICES.map((s) => s.slug) as [string, ...string[]];
const trimmed = (max: number) => z.string().trim().max(max);

/** Public enquiry payload. Strict: unknown keys are rejected. No price/budget fields exist. */
export const enquirySchema = z
  .object({
    attemptKey: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/),
    locale: z.enum(LOCALES),
    name: trimmed(100).min(1),
    company: trimmed(120).optional().default(""),
    market: z.enum(MARKET_CODES),
    service: z.union([z.enum(SERVICE_SLUGS), z.literal("help")]),
    channel: z.enum(["phone", "whatsapp", "email"]),
    email: trimmed(254).optional().default(""),
    callingCode: z.string().regex(/^\d{1,4}$/).optional().default(""),
    phone: trimmed(32).optional().default(""),
    replyLanguage: z.enum(LOCALES),
    tools: trimmed(300).optional().default(""),
    notes: trimmed(2000).optional().default(""),
    contactTime: z.enum(["any", "morning", "afternoon", "evening"]).default("any"),
    timezone: z.string().refine((v) => (TIMEZONES as readonly string[]).includes(v)),
    ack: z.literal(true),
    marketing: z.boolean().default(false),
    context: z
      .object({
        service: z.enum(SERVICE_SLUGS).optional(),
        demo: z.enum(DEMO_IDS).optional(),
        industry: z.enum(INDUSTRY_SLUGS).optional(),
        src: z.string().regex(/^[a-z0-9-]{1,40}$/).optional(),
      })
      .strict()
      .default({}),
    /** Honeypot: must stay empty. */
    website: z.string().max(0).optional().default(""),
    /** Milliseconds the form was open before sending. */
    elapsedMs: z.number().int().nonnegative(),
  })
  .strict()
  .superRefine((v, ctx) => {
    const needEmail = v.channel === "email";
    const needPhone = v.channel === "phone" || v.channel === "whatsapp";
    if (needEmail && !z.email().safeParse(v.email).success) ctx.addIssue({ code: "custom", path: ["email"], message: "email" });
    if (!needEmail && v.email && !z.email().safeParse(v.email).success) ctx.addIssue({ code: "custom", path: ["email"], message: "email" });
    if (needPhone || v.phone) {
      const ok = normalizePhone(v.callingCode, v.phone);
      if (!ok) ctx.addIssue({ code: "custom", path: ["phone"], message: "phone" });
    }
  });

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

/** E.164 or null. */
export function normalizePhone(callingCode: string, phone: string): string | null {
  if (!phone) return null;
  const raw = phone.trim().startsWith("+") ? phone.trim() : `+${callingCode}${phone.replace(/^0+/, "")}`;
  const p = parsePhoneNumberFromString(raw);
  return p && p.isValid() ? p.number : null;
}

export function marketOpen(m: string): boolean {
  return (MARKETS as Record<string, { intake: string }>)[m]?.intake === "open";
}

/** Field keys in display order (used for the error summary). */
export const FIELD_ORDER = ["name", "market", "channel", "email", "phone", "ack"] as const;
