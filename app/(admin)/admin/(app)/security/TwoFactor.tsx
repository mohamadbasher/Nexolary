"use client";

import { useActionState } from "react";
import { A } from "../../strings";
import { confirm2faAction, enable2faAction } from "../../actions";

export default function TwoFactor() {
  const [st, start, p1] = useActionState(enable2faAction, null);
  const [done, confirm, p2] = useActionState(confirm2faAction, null);
  if (done?.ok) return <p className="adm-flash ok" role="status">{A.security.done}</p>;
  return (
    <section className="adm-card" style={{ maxWidth: 640, marginTop: 16 }}>
      {st?.stage !== "verify" ? (
        <form action={start} className="form" style={{ gap: 10 }}>
          <div className="field"><label htmlFor="pw">{A.security.password}</label><input id="pw" name="password" type="password" className="input ltr" required autoComplete="current-password" /></div>
          <button className="btn btn-pine btn-sm" style={{ justifySelf: "start" }} disabled={p1}>{A.security.enable}</button>
          {st?.stage === "error" && <p className="adm-flash bad">{A.security.failed}</p>}
        </form>
      ) : (
        <>
          <p>{A.security.uri}</p>
          <p className="adm-mono" style={{ fontSize: "1.1rem", fontWeight: 700 }}>{st.secret}</p>
          <details><summary className="hint">otpauth URI</summary><p className="adm-mono">{st.uri}</p></details>
          {st.backup && <><p>{A.security.backup}</p><p className="adm-mono">{st.backup.join("  ")}</p></>}
          <form action={confirm} className="form" style={{ gap: 10 }}>
            <div className="field"><label htmlFor="code">{A.security.code}</label><input id="code" name="code" className="input ltr" inputMode="numeric" autoComplete="one-time-code" required /></div>
            <button className="btn btn-pine btn-sm" style={{ justifySelf: "start" }} disabled={p2}>{A.security.confirm}</button>
            {done && !done.ok && <p className="adm-flash bad">{A.security.failed}</p>}
          </form>
        </>
      )}
    </section>
  );
}
