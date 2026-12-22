import { redirect } from "next/navigation";
import { requireStaff } from "@/server/auth";
import { getDb } from "@/server/db";
import { can } from "@/server/permissions";
import { A } from "../../strings";
import { toggleStaffAction } from "../../actions";
import AddStaff from "./AddStaff";

export default async function Team({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const s = await requireStaff();
  if (!can(s.role, "team.manage")) redirect("/admin?err=forbidden");
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db.selectFrom("staff").innerJoin("user", "user.id", "staff.user_id")
    .select(["staff.user_id", "staff.display_name", "staff.role", "staff.active", "user.email", "user.twoFactorEnabled"]).orderBy("staff.created_at").execute();
  return (
    <>
      <h1>{A.team.title}</h1>
      <p className="adm-intro">{A.team.intro}</p>
      {sp.ok && <p className="adm-flash ok">{A.lead.done}</p>}
      <div className="adm-scroll">
        <table className="adm-table">
          <thead><tr><th>{A.team.name}</th><th>{A.team.email}</th><th>{A.team.role}</th><th>{A.team.twofa}</th><th>{A.team.active}</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.user_id}>
                <td>{r.display_name}</td><td className="ltr">{r.email}</td><td>{A.roles[r.role]}</td>
                <td>{r.twoFactorEnabled ? <span className="chip chip-ok">{A.common.yes}</span> : <span className="chip chip-warn">{A.common.no}</span>}</td>
                <td>{r.active ? A.common.yes : A.common.no}</td>
                <td>{r.user_id !== s.userId && (
                  <form action={toggleStaffAction}>
                    <input type="hidden" name="user" value={r.user_id} /><input type="hidden" name="active" value={r.active ? "0" : "1"} />
                    <button className="btn btn-outline btn-sm">{r.active ? A.team.deactivate : A.team.activate}</button>
                  </form>
                )}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AddStaff />
    </>
  );
}
