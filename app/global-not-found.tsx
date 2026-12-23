import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Noto_Sans_Arabic, Heebo } from "next/font/google";
import "@/ui/site.css";
import { getDict } from "@/content";
import { LOCALES } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { Logo } from "@/ui/Logo";
import LocalizedNotFound from "@/features/notfound/LocalizedNotFound";

const inter = Inter({ subsets: ["latin"], variable: "--nf-en", display: "swap" });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--nf-ar", display: "swap", preload: false });
const hebrew = Heebo({ subsets: ["hebrew", "latin"], variable: "--nf-he", display: "swap", preload: false });

export const metadata: Metadata = { title: "404 · Nexolary" };

export default function GlobalNotFound() {
  const copy = Object.fromEntries(LOCALES.map((l) => {
    const d = getDict(l);
    return [l, { ...d.notFound, services: d.cta.allServices, demos: DEMOS_VISIBLE ? d.cta.allDemos : undefined }];
  })) as Parameters<typeof LocalizedNotFound>[0]["copy"];
  return (
    <html lang="he" dir="rtl" className={`${inter.variable} ${arabic.variable} ${hebrew.variable}`}>
      <body>
        <header className="site-header"><div className="container bar"><Link href="/" className="brand" aria-label="Nexolary"><Logo /></Link></div></header>
        <main id="main"><LocalizedNotFound copy={copy} /></main>
      </body>
    </html>
  );
}
