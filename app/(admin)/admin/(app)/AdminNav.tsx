"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  const current = (h: string) => (h === "/admin" ? path === "/admin" || path.startsWith("/admin/leads") : path.startsWith(h));
  return (
    <nav aria-label="Admin">
      <ul>{links.map((l) => <li key={l.href}><Link href={l.href} aria-current={current(l.href) ? "page" : undefined}>{l.label}</Link></li>)}</ul>
    </nav>
  );
}
