import { describe, expect, it } from "vitest";
import { getLegal } from "@/content/legal";
import { LEGAL_FACTS } from "@/content/legal/facts";
import { CONTACT } from "@/content/contact";
import { containsPrice } from "@/lib/content-guard";
import { legalReleaseProblems } from "@/lib/legal-release";

const LOCALES = ["en", "he", "ar"] as const;
const KINDS = ["privacy", "terms", "accessibility"] as const;

describe("legal pages content (owner's legal package)", () => {
  it("has the same section ids and groups in all three languages", () => {
    for (const k of KINDS) {
      const shape = LOCALES.map((l) => getLegal(l)[k].groups.map((g) => g.items.map((i) => i.id).join(",")).join("|"));
      expect(shape[1]).toBe(shape[0]);
      expect(shape[2]).toBe(shape[0]);
    }
    const fieldKeys = LOCALES.map((l) => Object.keys(getLegal(l).fields).sort().join());
    expect(fieldKeys[1]).toBe(fieldKeys[0]);
    expect(fieldKeys[2]).toBe(fieldKeys[0]);
    expect(LOCALES.map((l) => getLegal(l).storage.map((s) => s.key).join())).toEqual(Array(3).fill("nx_lang,nx_market,nx_consent_v1,nx_enquiry_draft_v1,nx_enquiry_attempt_v1"));
  });

  it("carries no review markers, empty strings or prices", () => {
    for (const l of LOCALES) {
      const all = JSON.stringify(getLegal(l));
      expect(all).not.toMatch(/requiredInserts|BLOCKED_REVIEW|HOLD|:after"|:before"/);
      for (const k of KINDS) for (const g of getLegal(l)[k].groups) {
        expect(g.title.trim()).not.toBe("");
        for (const i of g.items) {
          expect(i.heading.trim()).not.toBe("");
          expect(i.text.trim()).not.toBe("");
          expect(containsPrice(i.text)).toBe(false);
        }
      }
    }
  });

  it("uses the same public contact as the rest of the site", () => {
    expect(LEGAL_FACTS.contact.email).toBe(CONTACT.email.value);
    expect(LEGAL_FACTS.contact.phoneDisplay).toBe(CONTACT.phone.display);
    expect(LEGAL_FACTS.contact.tel).toBe(CONTACT.phone.tel);
  });
});

describe("site operator box (owner decision 2026-12-25)", () => {
  it("publishes only the business name, not personal or registration details", () => {
    expect(Object.keys(LEGAL_FACTS.operator)).toEqual(["name"]);
    expect(LEGAL_FACTS.operator.name).toBe("Nexolary");
    expect("privacy" in LEGAL_FACTS).toBe(false);
    expect("accessibility" in LEGAL_FACTS).toBe(false);
    for (const l of LOCALES) {
      const L = getLegal(l);
      for (const k of ["legalName", "legalForm", "registeredIn", "registration", "postalContact", "controller", "privacyContact", "officer", "representative", "coordinator"]) {
        expect(k in L.fields).toBe(false);
      }
      // The texts no longer point to an operator "named at the top of this page".
      for (const id of ["P01", "T01"]) {
        const item = [...L.privacy.groups, ...L.terms.groups].flatMap((g) => g.items).find((i) => i.id === id);
        expect(item?.text).toContain("Nexolary");
      }
    }
  });
});

describe("legal release check", () => {
  const complete = () => ({
    approved: true,
    operator: { name: "Nexolary" },
    contact: { email: "info@nexolary.com", phoneDisplay: "+972 52-995-0500", tel: "+972529950500", monitored: true },
    dates: { privacy: { version: "1.0", effective: "2027-01-15" }, terms: { version: "1.0", effective: "2027-01-15" }, accessibility: { lastUpdated: "2027-01-15" } },
    tables: { processing: "rows", recipients: "rows", retention: "rows", rights: "rows", reviewAndBarriers: "rows", premisesOrRemote: "rows" },
    behaviour: { visitCountingOffByDefault: true, marketingDisabledUntilApproved: true },
  });

  it("holds the release today (sign-off and tables missing), while the site already does what P09 and P12 say", () => {
    const p = legalReleaseProblems(LEGAL_FACTS);
    expect(p.length).toBeGreaterThan(0);
    expect(p).toContain("approved: owner and legal sign-off not recorded");
    expect(p).toContain("tables.processing: not confirmed");
    expect(p.some((x) => x.startsWith("behaviour."))).toBe(false);
  });

  it("passes only with every fact confirmed", () => {
    expect(legalReleaseProblems(complete())).toEqual([]);
  });

  it("rejects placeholders, blanks, bad dates and mismatched phone numbers", () => {
    const f = complete();
    f.operator.name = "TBD";
    f.dates.privacy.version = "  ";
    f.dates.terms.effective = "15/01/2027";
    f.contact.tel = "+972500000000";
    const p = legalReleaseProblems(f);
    expect(p).toContain("operator.name: looks like a placeholder");
    expect(p).toContain("dates.privacy.version: blank");
    expect(p).toContain("dates.terms.effective: use YYYY-MM-DD");
    expect(p).toContain("contact: phone display and tel differ");
  });
});
