import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { getLegal } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";
import LegalPage from "@/ui/LegalPage";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const doc = getLegal(locale).accessibility;
  return pageMetadata({ locale, path: "/accessibility", title: doc.title, description: doc.groups[0].items[0].text });
}

export default async function Page({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LegalPage locale={locale} kind="accessibility" />;
}
