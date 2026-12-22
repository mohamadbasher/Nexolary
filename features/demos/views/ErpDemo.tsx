"use client";

import DemoShell, { stepsFrom } from "../DemoShell";
import { useDemo } from "../useDemo";
import { erpInit, erpReducer, type ErpRole } from "../machines";
import { demoStrings } from "../strings";
import { noticeOf, toneOf, type DemoViewProps } from "./common";

export default function ErpDemo({ locale, t, cta, service }: DemoViewProps) {
  const S = demoStrings(locale).erp;
  const { state: s, dispatch, undo, reset, canUndo } = useDemo(erpReducer, erpInit, { demoId: "erp", locale });
  const po = s.po;
  const idx: Record<string, number> = { empty: 0, draft: 1, submitted: 2, approved: 3, partial: 4, received: 5, closed_short: 5 };
  const steps = stepsFrom([S.s1, S.s2, S.s3, S.s4, S.s5], idx[s.phase] ?? 0, s.done);
  const statusChip = po ? (po.status === "partial" || po.status === "submitted" ? "chip-warn" : po.status === "draft" ? "chip-plain" : "chip-ok") : "";

  const actions: { role: ErpRole; label: string; run: () => void; show: boolean }[] = [
    { role: "requester", label: S.create, run: () => dispatch({ type: "create" }), show: !po },
    { role: "requester", label: S.submit, run: () => dispatch({ type: "submit" }), show: po?.status === "draft" },
    { role: "manager", label: S.approve, run: () => dispatch({ type: "approve" }), show: po?.status === "submitted" },
    { role: "receiver", label: S.receive10, run: () => dispatch({ type: "receive", qty: 10, receiptId: "GRN-1" }), show: po?.status === "approved" },
    { role: "receiver", label: S.receiveAgain, run: () => dispatch({ type: "receive", qty: 10, receiptId: "GRN-1" }), show: po?.status === "partial" },
    { role: "receiver", label: S.receiveOver, run: () => dispatch({ type: "receive", qty: 5, receiptId: "GRN-3" }), show: po?.status === "partial" },
    { role: "receiver", label: S.receive2, run: () => dispatch({ type: "receive", qty: 2, receiptId: "GRN-2" }), show: po?.status === "partial" },
    { role: "manager", label: S.closeShort, run: () => dispatch({ type: "closeShort" }), show: po?.status === "partial" },
  ];

  return (
    <DemoShell
      demoId="erp" locale={locale} t={t} cta={cta} service={service} steps={steps}
      status={noticeOf(S, s.notice)} tone={toneOf(s.notice)} done={s.done} canUndo={canUndo} onUndo={undo} onReset={reset}
      perspective={{
        label: S.role, value: s.role, onChange: (v) => dispatch({ type: "switchRole", role: v as ErpRole }),
        options: (["requester", "manager", "receiver"] as ErpRole[]).map((r) => ({ value: r, label: S[r] })),
      }}
    >
      <p className="hint">{S.roleNote}</p>
      <div className="row-2">
        <div className="panel">
          <div className="panel-head">
            <h3>{S.po}</h3>
            {po && <span className={`chip ${statusChip}`}>{S[po.status]}</span>}
          </div>
          {!po ? <p className="muted">{S.empty}</p> : (
            <dl className="kv">
              <dt>{S.ordered}</dt><dd className="num">{po.qty}</dd>
              <dt>{S.got}</dt><dd className="num">{po.received}</dd>
              <dt>{S.outstanding}</dt><dd className="num">{po.status === "closed_short" ? 0 : po.qty - po.received}</dd>
              <dt>{S.createdBy}</dt><dd>{S[po.createdBy]}</dd>
              {po.receipts.length > 0 && <><dt>GRN</dt><dd className="ltr num">{po.receipts.join(", ")}</dd></>}
            </dl>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
            {actions.filter((a) => a.show).map((a) => (
              <button key={a.label} type="button" className={`btn btn-sm ${a.role === s.role ? "btn-pine" : "btn-outline"}`} onClick={a.run}>
                {a.label}
                {a.role !== s.role && <span className="muted" style={{ fontWeight: 500 }}> · {S[a.role]}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="panel op">
          <div className="panel-head"><h3>{S.stock}</h3></div>
          <p style={{ fontSize: "2.4rem", fontWeight: 800, lineHeight: 1 }} className="num" data-testid="erp-stock">{s.stock}</p>
          <p className="hint" style={{ marginTop: 8 }}>{S.item}</p>
        </div>
      </div>
    </DemoShell>
  );
}
