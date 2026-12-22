"use client";

import { MARKETS } from "@/content/markets";
import { useMarket } from "@/lib/market-client";
import type { Locale } from "@/lib/i18n";

/** Two-line hero title (second line in the brand gradient). Swaps to the Gulf Arabic copy for Gulf markets. */
export default function HeroText(p: { locale: Locale; hero: [string, string]; sub: string; gulfHero: [string, string]; gulfSub: string }) {
  const market = useMarket();
  const gulf = p.locale === "ar" && market !== null && MARKETS[market].gulf;
  const [a, b] = gulf ? p.gulfHero : p.hero;
  return (
    <>
      <h1><span className="line">{a}</span> <span className="line grad">{b}</span></h1>
      <p className="sub">{gulf ? p.gulfSub : p.sub}</p>
    </>
  );
}
