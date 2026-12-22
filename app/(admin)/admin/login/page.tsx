import { redirect } from "next/navigation";
import { A } from "../strings";
import { loginAction, totpAction } from "../actions";
import { currentStaff } from "@/server/auth";
import { Symbol } from "@/ui/Logo";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ err?: string; step?: string }> }) {
  const sp = await searchParams;
  if (sp.step !== "totp" && (await currentStaff())) redirect("/admin");
  const totp = sp.step === "totp";
  return (
    <main className="adm-login">
      <div className="form-card form">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Symbol size={32} tone="dark" /><strong style={{ fontSize: "1.2rem" }}>{A.title}</strong>
        </div>
        <h1 style={{ fontSize: "1.4rem" }}>{totp ? A.login.totpTitle : A.login.title}</h1>
        {sp.err && <p className="adm-flash bad" role="alert">{totp ? A.login.totpFailed : A.login.failed}</p>}
        {totp ? (
          <form action={totpAction} className="form">
            <div className="field">
              <label htmlFor="code">{A.login.totp}</label>
              <input id="code" name="code" className="input ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" required autoFocus />
            </div>
            <button className="btn btn-pine btn-block">{A.login.totpSubmit}</button>
          </form>
        ) : (
          <form action={loginAction} className="form">
            <div className="field">
              <label htmlFor="email">{A.login.email}</label>
              <input id="email" name="email" type="email" className="input ltr" autoComplete="username" required autoFocus />
            </div>
            <div className="field">
              <label htmlFor="password">{A.login.password}</label>
              <input id="password" name="password" type="password" className="input ltr" autoComplete="current-password" required minLength={8} />
            </div>
            <button className="btn btn-pine btn-block">{A.login.submit}</button>
            <p className="hint">{A.login.note}</p>
          </form>
        )}
      </div>
    </main>
  );
}
