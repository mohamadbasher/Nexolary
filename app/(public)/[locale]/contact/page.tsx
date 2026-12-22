import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { DEMO_IDS, INDUSTRY_SLUGS, SERVICES } from "@/content/catalog";
import { CONTACT, whatsappHref } from "@/content/contact";
import { pageMetadata } from "@/lib/seo";
import { PageHero, ReplyNote } from "@/ui/blocks";
import ContactLink from "@/ui/ContactLink";
import { IconChat, IconMail, IconPhone } from "@/ui/icons";
import EnquiryForm from "@/features/enquiry/EnquiryForm";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: "/contact", title: d.contactPage.title, description: d.contactPage.intro });
}

export default async function Contact({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const c = d.contactPage;
  const serviceTitles = Object.fromEntries(SERVICES.map((s) => [s.slug, d.services[s.slug].title]));
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: c.title }]} title={c.title} lead={c.intro} />
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container contact-grid">
          <div>
            <h2 className="sr-only">{d.form.title}</h2>
            <p className="lead" style={{ marginBottom: 10 }}>{d.form.intro}</p>
            <ReplyNote text={d.look.replyPromise} className="contact-reply" />
            <EnquiryForm
              locale={locale} t={d.form} markets={d.markets}
              services={SERVICES.map((s) => ({ value: s.slug, label: d.services[s.slug].title }))}
              serviceTitles={serviceTitles}
              demos={Object.fromEntries(DEMO_IDS.map((id) => [id, d.demos[id].title]))}
              industries={Object.fromEntries(INDUSTRY_SLUGS.map((s) => [s, d.industries[s].title]))}
              privacyHref={href(locale, "/privacy")}
            />
          </div>
          <aside className="aside-sticky">
            <div className="card">
              <h2 style={{ fontSize: "1.1rem", marginBottom: 14 }}>{c.direct}</h2>
              <ul className="channels">
                {CONTACT.whatsapp.verified && (
                  <li><ContactLink locale={locale} channel="whatsapp" href={whatsappHref(d.look.waMessage)} external>
                    <IconChat size={20} /><span><span className="k">{c.whatsappLabel}</span><span className="v ltr num">{CONTACT.phone.display}</span></span>
                  </ContactLink></li>
                )}
                {CONTACT.phone.verified && (
                  <li><ContactLink locale={locale} channel="phone" href={`tel:${CONTACT.phone.tel}`}>
                    <IconPhone size={20} /><span><span className="k">{c.phoneLabel}</span><span className="v ltr num">{CONTACT.phone.display}</span></span>
                  </ContactLink></li>
                )}
                {CONTACT.email.verified && (
                  <li><ContactLink locale={locale} channel="email" href={`mailto:${CONTACT.email.value}`}>
                    <IconMail size={20} /><span><span className="k">{c.emailLabel}</span><span className="v ltr">{CONTACT.email.value}</span></span>
                  </ContactLink></li>
                )}
              </ul>
            </div>
            <div className="card">
              <h2 style={{ fontSize: "1rem", marginBottom: 6 }}>{c.hours}</h2>
              <p>{c.hoursText}</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
