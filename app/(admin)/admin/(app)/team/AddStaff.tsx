"use client";

import { useActionState } from "react";
import { A } from "../../strings";
import { addStaffAction } from "../../actions";

export default function AddStaff() {
  const [state, action, pending] = useActionState(addStaffAction, null);
  return (
    <section className="adm-card" style={{ marginTop: 20 }}>
      <form action={action} className="adm-filters" style={{ marginBottom: 0 }}>
        <div className="field"><label htmlFor="n">{A.team.name}</label><input id="n" name="name" className="input" required maxLength={80} /></div>
        <div className="field"><label htmlFor="e">{A.team.email}</label><input id="e" name="email" type="email" className="input ltr" required /></div>
        <div className="field"><label htmlFor="r">{A.team.role}</label>
          <select id="r" name="role" className="select">{(["sales", "editor", "analyst", "owner"] as const).map((r) => <option key={r} value={r}>{A.roles[r]}</option>)}</select></div>
        <button className="btn btn-pine" disabled={pending}>{A.team.add}</button>
      </form>
      {state?.ok && <p className="adm-flash ok" role="status">{A.team.created} <code className="adm-mono">{state.password}</code></p>}
      {state && !state.ok && <p className="adm-flash bad" role="alert">{state.error}</p>}
    </section>
  );
}
