import { requireStaff } from "@/server/auth";
import { A } from "../../strings";
import TwoFactor from "./TwoFactor";

export default async function Security() {
  const s = await requireStaff();
  return (
    <>
      <h1>{A.security.title}</h1>
      <p className={`adm-flash ${s.twoFactor ? "ok" : "bad"}`} style={{ maxWidth: 640 }}>{s.twoFactor ? A.security.on : A.security.off}</p>
      {!s.twoFactor && <TwoFactor />}
    </>
  );
}
