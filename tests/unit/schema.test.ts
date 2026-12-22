import { describe, expect, it } from "vitest";
import { enquirySchema, normalizePhone, marketOpen } from "@/features/enquiry/schema";
import { splitSql } from "@/server/migrate";

const base = {
  attemptKey: "abcdefghijklmnop1234", locale: "ar", name: "Sample", market: "IL", service: "wholesale", channel: "email",
  email: "a@example.com", replyLanguage: "ar", timezone: "Asia/Jerusalem", ack: true, elapsedMs: 5000,
};

describe("enquiry schema", () => {
  it("accepts a minimal valid enquiry", () => expect(enquirySchema.safeParse(base).success).toBe(true));
  it("rejects unknown keys (strict) such as a budget field", () => {
    expect(enquirySchema.safeParse({ ...base, budget: "10000" }).success).toBe(false);
  });
  it("requires the privacy acknowledgement", () => expect(enquirySchema.safeParse({ ...base, ack: false }).success).toBe(false));
  it("requires a valid phone for phone and WhatsApp", () => {
    expect(enquirySchema.safeParse({ ...base, channel: "whatsapp", email: "", callingCode: "972", phone: "123" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...base, channel: "whatsapp", email: "", callingCode: "972", phone: "052-995-0500" }).success).toBe(true);
  });
  it("caps field lengths", () => expect(enquirySchema.safeParse({ ...base, notes: "x".repeat(2001) }).success).toBe(false));
  it("rejects a non-allowlisted context value", () => {
    expect(enquirySchema.safeParse({ ...base, context: { src: "https://evil" } }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...base, context: { demo: "nope" } }).success).toBe(false);
  });
  it("normalizes phones to E.164", () => {
    expect(normalizePhone("972", "052-995-0500")).toBe("+972529950500");
    expect(normalizePhone("971", "50 123 4567")).toBe("+971501234567");
    expect(normalizePhone("972", "12")).toBeNull();
  });
  it("respects market intake switches", () => {
    expect(marketOpen("IL")).toBe(true);
    expect(marketOpen("SA")).toBe(false);
  });
});

describe("migration splitter", () => {
  it("splits statements and drops comments", () => {
    expect(splitSql("-- c\nCREATE TABLE a (x int);\nCREATE INDEX i ON a (x);\n")).toEqual(["CREATE TABLE a (x int)", "CREATE INDEX i ON a (x)"]);
  });
});
