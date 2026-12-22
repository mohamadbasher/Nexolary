import Link from "next/link";
import { redirect } from "next/navigation";
import { currentStaff } from "@/server/auth";
import { can } from "@/server/permissions";
import { A } from "../strings";
import { logoutAction } from "../actions";
import AdminNav from "./AdminNav";
import { Symbol } from "@/ui/Logo";

export const dynamic = "force-dynamic";

export default async function AdminApp({ children }: { children: React.ReactNode }) {
  const s = await currentStaff();
  if (!s) redirect("/admin/login");
  const links = [
    can(s.role, "leads.view") && { href: "/admin", label: A.nav.queue },
    can(s.role, "outbox.view") && { href: "/admin/outbox", label: A.nav.outbox },
    can(s.role, "insights.view") && { href: "/admin/insights", label: A.nav.insights },
    can(s.role, "content.draft") && { href: "/admin/content", label: A.nav.content },
    can(s.role, "team.manage") && { href: "/admin/team", label: A.nav.team },
    { href: "/admin/security", label: A.nav.security },
  ].filter(Boolean) as { href: string; label: string }[];
  return (
    <div className="adm">
      <aside className="adm-side">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Symbol size={28} /><strong>{A.title}</strong></div>
        <AdminNav links={links} />
        <div className="who">
          <span>{s.name} · {A.roles[s.role]}</span>
          {!s.twoFactor && <Link href="/admin/security" className="chip chip-warn" style={{ justifySelf: "start" }}>{A.security.off.split(".")[0]}</Link>}
          <Link href="/he" style={{ color: "var(--ink-text)" }}>{A.nav.site}</Link>
          <form action={logoutAction}><button className="btn btn-ghost-dark btn-sm">{A.nav.logout}</button></form>
        </div>
      </aside>
      <main className="adm-main" id="main">{children}</main>
    </div>
  );
}
