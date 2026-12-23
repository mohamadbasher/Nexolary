import { describe, expect, it } from "vitest";
import { plural, pluralOf } from "@/lib/plural";
import en from "@/content/en";
import he from "@/content/he";
import ar from "@/content/ar";
import { demoStrings } from "@/features/demos/strings";

/** Language review: a count is never glued to one fixed word ("1 fields", "נשארו 1"). */
describe("plural forms", () => {
  it("form error summary agrees with 0–3 errors in every language", () => {
    expect(plural("en", 1, en.form.errors.summary)).toBe("Please check the following field:");
    expect(plural("en", 3, en.form.errors.summary)).toBe("Please check the following 3 fields:");
    expect(plural("he", 1, he.form.errors.summary)).toBe("נא לבדוק את השדה הבא:");
    expect(plural("he", 2, he.form.errors.summary)).toBe("נא לבדוק את שני השדות הבאים:");
    expect(plural("he", 3, he.form.errors.summary)).toBe("נא לבדוק את 3 השדות הבאים:");
    expect(plural("ar", 1, ar.form.errors.summary)).toBe("يرجى مراجعة الحقل التالي:");
    expect(plural("ar", 2, ar.form.errors.summary)).toBe("يرجى مراجعة الحقلين التاليين:");
    expect(plural("ar", 3, ar.form.errors.summary)).toBe("يرجى مراجعة الحقول الثلاثة التالية:");
    for (const d of [en, he, ar]) {
      for (const n of [1, 2, 3, 7, 11]) expect(plural("en", n, d.form.errors.summary)).not.toMatch(/\(s\)|\{n\}|\{count\}/);
    }
  });

  it("shop stock: singular, dual and plural", () => {
    const he_ = demoStrings("he").shop, ar_ = demoStrings("ar").shop, en_ = demoStrings("en").shop;
    expect(pluralOf("he", he_, "left", 1)).toBe("נותרה יחידה אחת");
    expect(pluralOf("he", he_, "left", 2)).toBe("נותרו שתי יחידות");
    expect(pluralOf("he", he_, "left", 4)).toBe("נותרו 4 יחידות");
    expect(pluralOf("ar", ar_, "left", 1)).toBe("تبقّت قطعة واحدة");
    expect(pluralOf("ar", ar_, "left", 2)).toBe("تبقّت قطعتان");
    expect(pluralOf("ar", ar_, "left", 4)).toBe("تبقّت 4 قطع");
    expect(pluralOf("ar", ar_, "left", 11)).toBe("تبقّت 11 قطعة");
    expect(pluralOf("en", en_, "left", 1)).toBe("1 left");
  });

  it("wholesale staff queue: zero, one and many orders", () => {
    const he_ = demoStrings("he").b2b, ar_ = demoStrings("ar").b2b, en_ = demoStrings("en").b2b;
    expect(pluralOf("he", he_, "pending", 1)).toBe("הזמנה אחת בחשבון הזה ממתינה לבדיקה");
    expect(pluralOf("he", he_, "pending", 0)).toBe("אין הזמנות שממתינות לבדיקה בחשבון הזה");
    expect(pluralOf("ar", ar_, "pending", 1)).toBe("طلب واحد بانتظار المراجعة في هذا الحساب");
    expect(pluralOf("ar", ar_, "pending", 3)).toBe("3 طلبات بانتظار المراجعة في هذا الحساب");
    expect(pluralOf("en", en_, "pending", 0)).toBe("No orders waiting for review on this account");
    expect(pluralOf("en", en_, "pending", 1)).toBe("1 order waiting for review on this account");
    expect(pluralOf("en", en_, "pending", 2)).toBe("2 orders waiting for review on this account");
  });

  it("demo cards no longer use arrows for quantity changes", () => {
    for (const d of [en, he, ar]) expect(d.demos.b2b.summary).not.toMatch(/[←→]/);
  });
});
