/**
 * Market settings. Country and language are independent choices.
 * `intake` is an owner decision: "open" accepts enquiries for that market,
 * "closed" shows an honest explanation and does not collect contact details.
 * Change a value here (reviewed PR) to open or close a market.
 */
export const MARKET_CODES = ["IL", "AE", "SA", "BH", "KW", "QA", "OM", "OTHER"] as const;
export type Market = (typeof MARKET_CODES)[number];

export type MarketConfig = {
  code: Market;
  intake: "open" | "closed";
  /** Default IANA zone for callback preferences; the visitor can change it. */
  timezone: string;
  callingCode: string;
  /** Gulf markets get the Gulf Arabic copy variant when the locale is Arabic. */
  gulf: boolean;
};

export const MARKETS: Record<Market, MarketConfig> = {
  IL: { code: "IL", intake: "open", timezone: "Asia/Jerusalem", callingCode: "972", gulf: false },
  AE: { code: "AE", intake: "open", timezone: "Asia/Dubai", callingCode: "971", gulf: true },
  SA: { code: "SA", intake: "closed", timezone: "Asia/Riyadh", callingCode: "966", gulf: true },
  BH: { code: "BH", intake: "closed", timezone: "Asia/Bahrain", callingCode: "973", gulf: true },
  KW: { code: "KW", intake: "closed", timezone: "Asia/Kuwait", callingCode: "965", gulf: true },
  QA: { code: "QA", intake: "closed", timezone: "Asia/Qatar", callingCode: "974", gulf: true },
  OM: { code: "OM", intake: "closed", timezone: "Asia/Muscat", callingCode: "968", gulf: true },
  OTHER: { code: "OTHER", intake: "open", timezone: "UTC", callingCode: "", gulf: false },
};

export const TIMEZONES = [
  "Asia/Jerusalem", "Asia/Dubai", "Asia/Riyadh", "Asia/Bahrain", "Asia/Kuwait",
  "Asia/Qatar", "Asia/Muscat", "Europe/London", "UTC",
] as const;

export function isMarket(v: unknown): v is Market {
  return typeof v === "string" && (MARKET_CODES as readonly string[]).includes(v);
}

export const MARKET_COOKIE = "nx_market";
