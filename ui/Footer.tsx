import Link from "next/link";
import { href, LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { GROUP_ORDER, serviceById } from "@/content/catalog";
import { CONTACT, whatsappHref } from "@/content/contact";
import type { Dict } from "@/content/types";
import { Logo } from "./Logo";
import ConsentButton from "./ConsentButton";
import ContactLink from "./ContactLink";

export default function Footer({ locale, d, flush }: { locale: Locale; d: Dict; flush?: boolean }) {
  const year = new Date().getFullYear();
  const featured = [GROUP_ORDER[0][0], GROUP_ORDER[0][1], GROUP_ORDER[1][0], GROUP_ORDER[2][0], GROUP_ORDER[2][1], GROUP_ORDER[4][3]];
  return (
    <footer className={`site-footer${flush ? " flush" : ""}`}>
      <div className="container">
        <div className="footer-grid">
          <div className="brand-col">
            <Link href={href(locale)} className="brand" aria-label={d.nav.home} ><Logo height={46} /></Link>
            <p style={{ marginTop: 16 }}>{d.footer.tagline}</p>
          </div>
          <div>
            <h2>{d.nav.services}</h2>
            <ul>
              {featured.map((id) => {
                const s = serviceById(id)!;
                return <li key={id}><Link href={href(locale, `/services/${s.slug}`)}>{d.services[s.slug].title}</Link></li>;
              })}
              <li><Link href={href(locale, "/services")}>{d.cta.allServices}</Link></li>
            </ul>
          </div>
          <div>
            <h2>{d.footer.company}</h2>
            <ul>
              <li><Link href={href(locale, "/about")}>{d.nav.about}</Link></li>
              <li><Link href={href(locale, "/process")}>{d.nav.process}</Link></li>
              <li><Link href={href(locale, "/industries")}>{d.nav.industries}</Link></li>
              {DEMOS_VISIBLE && <li><Link href={href(locale, "/demos")}>{d.nav.demos}</Link></li>}
            </ul>
          </div>
          <div>
            <h2>{d.footer.contact}</h2>
            <ul>
              <li><Link href={href(locale, "/contact")}>{d.cta.discuss}</Link></li>
              {CONTACT.email.verified && (
                <li><ContactLink channel="email" href={`mailto:${CONTACT.email.value}`} locale={locale}><bdi className="ltr">{CONTACT.email.value}</bdi></ContactLink></li>
              )}
              {CONTACT.phone.verified && (
                <li><ContactLink channel="phone" href={`tel:${CONTACT.phone.tel}`} locale={locale}><bdi className="ltr">{CONTACT.phone.display}</bdi></ContactLink></li>
              )}
              {CONTACT.whatsapp.verified && (
                <li><ContactLink channel="whatsapp" href={whatsappHref(d.look.waMessage)} locale={locale} external>{d.contactPage.whatsappLabel}</ContactLink></li>
              )}
            </ul>
          </div>
          <div>
            <h2>{d.footer.legal}</h2>
            <ul>
              <li><Link href={href(locale, "/privacy")}>{d.footer.privacy}</Link></li>
              <li><Link href={href(locale, "/terms")}>{d.footer.terms}</Link></li>
              <li><Link href={href(locale, "/accessibility")}>{d.footer.accessibility}</Link></li>
              <li><ConsentButton t={d.consent} label={d.footer.settings} storageHref={`${href(locale, "/privacy")}#storage`} /></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {year} <span lang="en" dir="ltr">Nexolary</span>. {d.footer.rights}</span>
          <ul style={{ display: "flex", gap: 16 }} aria-label={d.nav.language}>
            {LOCALES.map((l) => (
              <li key={l}><a href={href(l)} hrefLang={l} lang={l} aria-current={l === locale ? "true" : undefined}>{LOCALE_NAMES[l]}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
