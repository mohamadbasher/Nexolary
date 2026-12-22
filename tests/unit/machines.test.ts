import { describe, expect, it } from "vitest";
import * as M from "@/features/demos/machines";

const run = <S, A>(r: (s: S, a: A) => S, s: S, ...as: A[]) => as.reduce(r, s);

describe("D01 b2b reorder", () => {
  it("shows the shortage, requires an explicit choice, submits once", () => {
    let s = run(M.b2bReducer, M.b2bInit(), { type: "reorder" }, { type: "check" });
    expect(s.phase).toBe("short");
    const boxes = s.drafts.north!.lines.find((l) => l.sku === "boxes")!;
    expect(boxes).toMatchObject({ requested: 8, available: 6, resolution: "none" });
    expect(M.b2bReducer(s, { type: "submit" }).notice).toBe("resolve_first");
    s = run(M.b2bReducer, s, { type: "accept", sku: "boxes" }, { type: "submit" });
    expect(s.phase).toBe("submitted");
    expect(s.pending.north).toBe(1);
    s = M.b2bReducer(s, { type: "submit" });
    expect(s.notice).toBe("already_submitted");
    expect(s.pending.north).toBe(1);
  });
  it("keeps store accounts isolated", () => {
    const s = run(M.b2bReducer, M.b2bInit(), { type: "reorder" }, { type: "switchStore", store: "harbour" });
    expect(s.drafts.harbour).toBeNull();
    expect(s.drafts.north).not.toBeNull();
    expect(s.phase).toBe("idle");
  });
  it("never substitutes silently and enforces minimums", () => {
    const s = run(M.b2bReducer, M.b2bInit(), { type: "switchStore", store: "harbour" }, { type: "reorder" }, { type: "setQty", sku: "lids", qty: 1 });
    expect(s.notice).toBe("below_minimum");
    expect(s.drafts.harbour!.lines.find((l) => l.sku === "lids")!.requested).toBe(2);
  });
});

describe("D02 restaurant", () => {
  it("blocks a sold-out dish and sends exactly one ticket", () => {
    let s = run(M.restaurantReducer, M.restaurantInit(), { type: "add", item: "sandwich", modifier: "no_onion" }, { type: "toggleAvailability", item: "sandwich" });
    expect(s.phase).toBe("blocked");
    expect(M.restaurantReducer(s, { type: "send" }).notice).toBe("fix_basket");
    s = run(M.restaurantReducer, s, { type: "replace", from: "sandwich", to: "salad" }, { type: "send" }, { type: "send" });
    expect(s.sentCount).toBe(1);
    expect(s.ticket).toMatchObject({ table: 7, branch: "harbour" });
    s = run(M.restaurantReducer, s, { type: "advanceKitchen" }, { type: "advanceKitchen" });
    expect(s.kitchen).toBe("ready");
    expect(s.done).toBe(true);
  });
});

describe("D03 shop", () => {
  it("reserves the last unit once and restores once on cancel", () => {
    let s = run(M.shopReducer, M.shopInit(), { type: "selectVariant", variant: "green" }, { type: "selectPickup", pickup: "harbour" }, { type: "confirm" }, { type: "confirm" });
    expect(s.stock.green).toBe(0);
    expect(s.reservations).toBe(1);
    expect(s.notice).toBe("duplicate_confirm");
    s = M.shopReducer(s, { type: "orderAnother" });
    expect(s.notice).toBe("sold_out");
    s = run(M.shopReducer, s, { type: "cancel" }, { type: "cancel" });
    expect(s.stock.green).toBe(1);
    expect(s.restores).toBe(1);
  });
});

describe("D04 erp", () => {
  it("blocks self-approval, duplicate and over receipt; reconciles shortage", () => {
    let s = run(M.erpReducer, M.erpInit(), { type: "create" }, { type: "submit" }, { type: "approve" });
    expect(s.notice).toBe("self_approval_blocked");
    s = run(M.erpReducer, s, { type: "switchRole", role: "manager" }, { type: "approve" }, { type: "switchRole", role: "receiver" }, { type: "receive", qty: 10, receiptId: "GRN-1" });
    expect(s.stock).toBe(10);
    expect(s.po!.status).toBe("partial");
    s = M.erpReducer(s, { type: "receive", qty: 10, receiptId: "GRN-1" });
    expect(s.notice).toBe("duplicate_receipt");
    s = M.erpReducer(s, { type: "receive", qty: 5, receiptId: "GRN-3" });
    expect(s.notice).toBe("over_receipt");
    expect(s.stock).toBe(10);
    s = run(M.erpReducer, s, { type: "switchRole", role: "manager" }, { type: "closeShort" });
    expect(s.po!.status).toBe("closed_short");
  });
});

describe("D05 crm", () => {
  it("dedupes events and flags missing owner / overdue", () => {
    let s = run(M.crmReducer, M.crmInit(), { type: "ingest", eventKey: "evt-104" }, { type: "ingest", eventKey: "evt-104" });
    expect(s.createdCount).toBe(1);
    expect(M.crmFlags(s).missingOwner).toBe(true);
    expect(M.crmReducer(s, { type: "schedule", when: "tomorrow" }).notice).toBe("owner_first");
    s = run(M.crmReducer, s, { type: "assign", owner: "noor" }, { type: "schedule", when: "tomorrow" }, { type: "advanceClock" });
    expect(M.crmFlags(s).overdue).toBe(true);
    s = M.crmReducer(s, { type: "logCall", outcome: "interested" });
    expect(s.lead!.stage).toBe("contacted");
  });
});

describe("D06 booking", () => {
  it("one booking per slot, alternatives, past times blocked, reopen once", () => {
    let s = run(M.bookingReducer, M.bookingInit(), { type: "chooseSlot", slot: "10:00" }, { type: "confirm" }, { type: "switchCustomer" }, { type: "confirm" });
    expect(s.phase).toBe("conflict");
    expect(s.alternatives).not.toContain("10:00");
    expect(s.bookings.filter((b) => b.status === "confirmed")).toHaveLength(1);
    s = M.bookingReducer(s, { type: "chooseDay", day: "d1" });
    expect(M.bookingReducer(s, { type: "chooseSlot", slot: "11:00" }).notice).toBe("past_time");
    s = run(M.bookingReducer, s, { type: "cancelFirst" }, { type: "cancelFirst" });
    expect(s.reopened).toBe(1);
  });
});

describe("D07 field", () => {
  it("queues offline once, blocks closing with a missing part, hides internal notes", () => {
    let s = run(M.fieldReducer, M.fieldInit(), { type: "dispatch", tech: "sami" }, { type: "start" }, { type: "addEvidence", id: "ev1" }, { type: "markPartMissing" }, { type: "toggleOnline" }, { type: "submitReport" }, { type: "submitReport" });
    expect(s.queued).toEqual(["R-21-1"]);
    expect(s.notice).toBe("report_already_saved");
    s = M.fieldReducer(s, { type: "toggleOnline" });
    expect(s.synced).toEqual(["R-21-1"]);
    expect(M.fieldReducer(s, { type: "close" }).notice).toBe("cannot_close_missing_part");
    s = M.fieldReducer(s, { type: "scheduleReturn" });
    expect(s.status).toBe("return_scheduled");
    const summary = M.fieldCustomerSummary(s);
    expect(JSON.stringify(summary)).not.toContain("bracket");
    expect(summary.status).toBe("second_visit");
  });
});

describe("D08 assistant", () => {
  it("escalates guarantees and overrides; never sends", () => {
    for (const m of ["guarantee", "override"] as const) {
      const s = M.asstReducer(M.asstInit(), { type: "pick", message: m });
      expect(s.escalated).toBe(true);
      expect(M.asstBrief(s).requiresHumanReview).toBe(true);
      expect(s.outboundCalls).toBe(0);
    }
  });
  it("builds a brief only from allowlisted answers", () => {
    let s = M.asstReducer(M.asstInit(), { type: "pick", message: "maintenance" });
    s = M.asstReducer(s, { type: "answer", field: "teams", value: "999" });
    expect(s.teams).toBeNull();
    s = run(M.asstReducer, s, { type: "answer", field: "teams", value: "4-10" }, { type: "answer", field: "software", value: "paper" }, { type: "answer", field: "timeline", value: "later" });
    const b = M.asstBrief(s);
    expect(b.missingFields).toEqual([]);
    expect(b.proposedServiceId).toBe("field-service");
    expect(s.outboundCalls).toBe(0);
  });
});

describe("D09 reset", () => {
  it("every machine resets to its initial state", () => {
    expect(M.b2bReducer(run(M.b2bReducer, M.b2bInit(), { type: "reorder" }), { type: "reset" })).toEqual(M.b2bInit());
    expect(M.fieldReducer(run(M.fieldReducer, M.fieldInit(), { type: "dispatch", tech: "x" }), { type: "reset" })).toEqual(M.fieldInit());
  });
});
