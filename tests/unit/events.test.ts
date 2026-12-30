import { describe, expect, it } from "vitest";
import { pageKeyOf, sourceOf } from "@/lib/events";

describe("pageKeyOf", () => {
  it.each([
    ["/he", "home"],
    ["/en/", "home"],
    ["/ar/services", "services"],
    ["/he/services/erp", "service-erp"],
    ["/en/industries/distributors", "industry-distributors"],
    ["/he/demos/wholesale-order", "demo-wholesale-order"],
    ["/ar/campaigns/restaurants", "campaign-restaurants"],
    ["/he/start/apps", "start-apps"],
    ["/ar/start/online-shops", "start-online-shops"],
    ["/he/about?x=1#team", "about"],
    ["/he/privacy", "privacy"],
  ])("%s → %s", (path, key) => expect(pageKeyOf(path)).toBe(key));

  it("never records free text, deep paths or odd slugs", () => {
    expect(pageKeyOf("/he/services/Some Name")).toBe("other");
    expect(pageKeyOf("/he/services/erp/extra")).toBe("other");
    expect(pageKeyOf("/he/admin")).toBe("other");
    expect(pageKeyOf("/he/services/" + "a".repeat(31))).toBe("other");
  });
});

describe("sourceOf", () => {
  const own = "nexolary.com";
  it.each([
    ["", "direct"],
    ["https://www.google.com/", "google"],
    ["https://www.google.co.il/search", "google"],
    ["https://news.google.com/", "google"],
    ["https://mail.google.com/mail/u/0/", "email"],
    ["https://outlook.live.com/", "email"],
    ["https://www.bing.com/", "bing"],
    ["https://lm.facebook.com/l.php", "facebook"],
    ["https://m.facebook.com/", "facebook"],
    ["https://l.instagram.com/", "instagram"],
    ["https://wa.me/972500000000", "whatsapp"],
    ["https://web.whatsapp.com/", "whatsapp"],
    ["https://www.linkedin.com/feed/", "linkedin"],
    ["https://lnkd.in/abc", "linkedin"],
    ["https://www.tiktok.com/", "tiktok"],
    ["https://t.co/abc", "x"],
    ["https://x.com/", "x"],
    ["https://www.youtube.com/watch", "youtube"],
    ["https://youtu.be/abc", "youtube"],
    ["https://example.org/", "other"],
    ["not a url", "other"],
  ])("%s → %s", (ref, src) => expect(sourceOf(ref, own)).toBe(src));

  it("moving inside the site is not a new source", () => {
    expect(sourceOf("https://nexolary.com/he/services", own)).toBeNull();
    expect(sourceOf("https://www.nexolary.com/he", own)).toBeNull();
  });
  it("a look-alike domain is not ours", () => {
    expect(sourceOf("https://nexolary.com.example.net/", own)).toBe("other");
  });
});
