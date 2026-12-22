import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale } from "@/lib/i18n";

const LOCALE_RE = /^\/(ar|he|en)(\/|$)/;
const CANONICAL_HOST = process.env.CANONICAL_HOST || "nexolary.com";

/**
 * 1. www → apex (308) once the canonical host is live.
 * 2. "/" is an alias of the Hebrew home (canonical /he). Legacy anchors (#services,
 *    #about, #tech, #process, #contact, #top) never reach the server and resolve
 *    to the same section ids on the Hebrew home.
 *    Exception: a visitor who chose Arabic or English in the language switcher
 *    (cookie nx_lang) is sent from "/" to that home (307, not cached as permanent).
 * 3. Any other unprefixed path is served by the Hebrew tree, which answers a real
 *    404 page instead of a successful home response.
 */
export function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const host = req.headers.get("host") || "";
  if (host === `www.${CANONICAL_HOST}`) {
    const to = new URL(url.pathname + url.search, `https://${CANONICAL_HOST}`);
    return NextResponse.redirect(to, 308);
  }
  const p = url.pathname;
  if (LOCALE_RE.test(p)) return NextResponse.next();
  // A visitor who picked Arabic or English in the language switcher lands on that home from "/".
  const pref = req.cookies.get(LOCALE_COOKIE)?.value;
  if (p === "/" && isLocale(pref) && pref !== "he") {
    const to = url.clone();
    to.pathname = `/${pref}`;
    return NextResponse.redirect(to, 307);
  }
  const target = url.clone();
  target.pathname = p === "/" ? "/he" : `/he${p}`;
  return NextResponse.rewrite(target);
}

export const config = {
  matcher: ["/((?!api|admin|_next|og/|brand/|icon\.svg|robots\.txt|sitemap\.xml|favicon\.ico|.*\.[a-z0-9]{2,5}$).*)"],
};
