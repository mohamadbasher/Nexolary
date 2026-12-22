import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Inter, Noto_Sans_Arabic, Heebo } from "next/font/google";
import "@/ui/site.css";
import { LOCALES, dirOf, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { GROUP_ORDER, INDUSTRIES, serviceById } from "@/content/catalog";
import { SITE_URL, jsonLd } from "@/lib/seo";
import Header, { type MegaMenu } from "@/ui/Header";
import Footer from "@/ui/Footer";
import Measure from "@/ui/Measure";
import SpotlightRoot from "@/ui/Spotlight";
import WhatsAppFloat from "@/ui/WhatsAppFloat";
import { CONTACT, whatsappHref } from "@/content/contact";

const inter = Inter({ subsets: ["latin"], variable: "--nf-en", display: "swap" });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--nf-ar", display: "swap", preload: false });
const hebrew = Heebo({ subsets: ["hebrew", "latin"], variable: "--nf-he", display: "swap", preload: false });

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#07070f", width: "device-width", initialScale: 1, viewportFit: "cover" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return { metadataBase: new URL(SITE_URL), title: { default: d.meta.siteTitle, template: "%s · Nexolary" }, description: d.meta.siteDescription };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  // All three families are declared (non-active ones are not preloaded); the language switcher shows each name in its own typeface.
  const fontClass = [inter.variable, arabic.variable, hebrew.variable].join(" ");
  const menu: MegaMenu = {
    groups: GROUP_ORDER.map((ids, gi) => ({
      title: d.groups[gi],
      items: ids.map((id) => {
        const s = serviceById(id)!;
        return { slug: s.slug, title: d.services[s.slug].title, desc: d.services[s.slug].intro };
      }),
    })),
    industries: INDUSTRIES.map((i) => {
      const c = d.industries[i.slug];
      return { slug: i.slug, title: c.title, desc: c.intro.split(/(?<=[.!؟?])\s/)[0] };
    }),
  };
  const org = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "Nexolary", url: SITE_URL, logo: `${SITE_URL}/brand/nexolary-mark.png`, email: "info@nexolary.com" },
      { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: "Nexolary", inLanguage: ["ar", "he", "en"], publisher: { "@id": `${SITE_URL}/#org` } },
    ],
  };
  return (
    <html lang={locale} dir={dirOf(locale)} className={fontClass}>
      <body>
        <a href="#main" className="skip-link">{d.meta.skip}</a>
        <Header locale={locale} nav={d.nav} cta={d.cta} menu={menu} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer locale={locale} d={d} />
        {CONTACT.whatsapp.verified && <WhatsAppFloat locale={locale} href={whatsappHref(d.look.waMessage)} label={d.look.waFloat} />}
        <SpotlightRoot />
        <Measure />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(org) }} />
      </body>
    </html>
  );
}
