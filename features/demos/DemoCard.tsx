import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import type { DemoId } from "@/content/catalog";
import type { Dict } from "@/content/types";
import { DEMO_ICONS, IconArrow } from "@/ui/icons";

export default function DemoCard({ id, locale, d }: { id: DemoId; locale: Locale; d: Dict }) {
  const c = d.demos[id];
  const Icon = DEMO_ICONS[id];
  return (
    <Link href={href(locale, `/demos/${id}`)} className="card card-link demo-card reveal">
      <div className="meta">
        <span className="icon-tile"><Icon size={24} /></span>
        <span className="chip chip-ok">{d.look.live}</span>
      </div>
      <h3>{c.title}</h3>
      <p>{c.summary}</p>
      <span className="link-arrow">{d.cta.openDemo} <IconArrow size={18} /></span>
    </Link>
  );
}
