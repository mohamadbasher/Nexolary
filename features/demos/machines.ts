/**
 * Deterministic demo state machines. Pure functions: no I/O, no network, no
 * real users, no money. Every state has a named `phase` that tests assert on.
 * `notice` is a code for the last rejected or noteworthy action (translated in the view).
 */

export type Base = { phase: string; notice: string | null; done: boolean };

/* ------------------------------------------------------------------ b2b */
export type StoreId = "north" | "harbour";
export type B2BLine = { sku: string; requested: number; available: number | null; resolution: "none" | "accepted" | "staff" };
export type B2BDraft = { lines: B2BLine[]; submitted: boolean };
export type B2BState = Base & {
  store: StoreId;
  drafts: Record<StoreId, B2BDraft | null>;
  pending: Record<StoreId, number>;
};
export type B2BAction =
  | { type: "switchStore"; store: StoreId }
  | { type: "reorder" }
  | { type: "setQty"; sku: string; qty: number }
  | { type: "check" }
  | { type: "accept"; sku: string }
  | { type: "askStaff"; sku: string }
  | { type: "submit" }
  | { type: "reset" };

/** Previous orders and availability per fictional store account. No prices anywhere. */
export const B2B_STORES: Record<StoreId, { last: { sku: string; qty: number }[]; stock: Record<string, number>; minQty: number }> = {
  north: { last: [{ sku: "cups", qty: 12 }, { sku: "boxes", qty: 8 }, { sku: "bags", qty: 4 }], stock: { cups: 12, boxes: 6, bags: 4 }, minQty: 1 },
  harbour: { last: [{ sku: "napkins", qty: 20 }, { sku: "lids", qty: 10 }], stock: { napkins: 20, lids: 10 }, minQty: 2 },
};

export function b2bInit(): B2BState {
  return { phase: "idle", notice: null, done: false, store: "north", drafts: { north: null, harbour: null }, pending: { north: 0, harbour: 0 } };
}

function b2bDraft(s: B2BState): B2BDraft | null {
  return s.drafts[s.store];
}
function withDraft(s: B2BState, d: B2BDraft | null, phase: string, notice: string | null = null): B2BState {
  return { ...s, drafts: { ...s.drafts, [s.store]: d }, phase, notice };
}
export function b2bUnresolved(d: B2BDraft | null): B2BLine[] {
  return d ? d.lines.filter((l) => l.available !== null && l.available < l.requested && l.resolution === "none") : [];
}

export function b2bReducer(s: B2BState, a: B2BAction): B2BState {
  const d = b2bDraft(s);
  switch (a.type) {
    case "reset":
      return b2bInit();
    case "switchStore": {
      if (a.store === s.store) return s;
      const next = { ...s, store: a.store, notice: "store_switched" };
      const nd = next.drafts[a.store];
      return { ...next, phase: !nd ? "idle" : nd.submitted ? "submitted" : nd.lines.some((l) => l.available !== null) ? "checked" : "draft", done: !!nd?.submitted };
    }
    case "reorder": {
      if (d?.submitted) return { ...s, notice: "already_submitted" };
      const lines = B2B_STORES[s.store].last.map((l) => ({ sku: l.sku, requested: l.qty, available: null, resolution: "none" as const }));
      return withDraft(s, { lines, submitted: false }, "draft");
    }
    case "setQty": {
      if (!d || d.submitted) return s;
      const min = B2B_STORES[s.store].minQty;
      const qty = Math.max(min, Math.min(99, Math.round(a.qty)));
      const lines = d.lines.map((l) => (l.sku === a.sku ? { ...l, requested: qty, available: null, resolution: "none" as const } : l));
      return withDraft(s, { ...d, lines }, "draft", a.qty < min ? "below_minimum" : null);
    }
    case "check": {
      if (!d || d.submitted) return s;
      const stock = B2B_STORES[s.store].stock;
      // Availability is shown; quantities are never changed silently.
      const lines = d.lines.map((l) => ({ ...l, available: stock[l.sku] ?? 0 }));
      const short = lines.some((l) => (l.available ?? 0) < l.requested && l.resolution === "none");
      return withDraft(s, { ...d, lines }, short ? "short" : "checked", short ? "quantity_short" : null);
    }
    case "accept": {
      if (!d || d.submitted) return s;
      const lines = d.lines.map((l) => (l.sku === a.sku && l.available !== null && l.available < l.requested ? { ...l, requested: l.available, resolution: "accepted" as const } : l));
      const nd = { ...d, lines };
      return withDraft(s, nd, b2bUnresolved(nd).length ? "short" : "checked", "change_accepted");
    }
    case "askStaff": {
      if (!d || d.submitted) return s;
      const lines = d.lines.map((l) => (l.sku === a.sku && l.available !== null && l.available < l.requested ? { ...l, resolution: "staff" as const } : l));
      const nd = { ...d, lines };
      return withDraft(s, nd, b2bUnresolved(nd).length ? "short" : "checked", "staff_check");
    }
    case "submit": {
      if (!d) return { ...s, notice: "no_draft" };
      if (d.submitted) return { ...s, notice: "already_submitted" };
      if (d.lines.some((l) => l.available === null)) return { ...s, notice: "check_first" };
      if (b2bUnresolved(d).length) return { ...s, phase: "short", notice: "resolve_first" };
      const next = withDraft(s, { ...d, submitted: true }, "submitted", "sent_for_review");
      return { ...next, pending: { ...s.pending, [s.store]: s.pending[s.store] + 1 }, done: true };
    }
  }
}

/* ----------------------------------------------------------- restaurant */
export type MenuItem = "sandwich" | "salad" | "soup";
export type RLine = { item: MenuItem; modifier: "none" | "no_onion"; note: string };
export type RestaurantState = Base & {
  available: Record<MenuItem, boolean>;
  basket: RLine[];
  ticket: { table: number; branch: string; lines: RLine[] } | null;
  kitchen: "none" | "received" | "preparing" | "ready";
  sentCount: number;
  waiterCalls: number;
  billRequested: boolean;
};
export type RestaurantAction =
  | { type: "add"; item: MenuItem; modifier?: RLine["modifier"] }
  | { type: "remove"; item: MenuItem }
  | { type: "replace"; from: MenuItem; to: MenuItem }
  | { type: "toggleAvailability"; item: MenuItem }
  | { type: "send" }
  | { type: "advanceKitchen" }
  | { type: "callWaiter" }
  | { type: "requestBill" }
  | { type: "reset" };

export function restaurantInit(): RestaurantState {
  return {
    phase: "browsing", notice: null, done: false, available: { sandwich: true, salad: true, soup: true }, basket: [],
    ticket: null, kitchen: "none", sentCount: 0, waiterCalls: 0, billRequested: false,
  };
}

export function restaurantReducer(s: RestaurantState, a: RestaurantAction): RestaurantState {
  const locked = s.ticket !== null;
  switch (a.type) {
    case "reset":
      return restaurantInit();
    case "add": {
      if (locked) return { ...s, notice: "already_sent" };
      if (!s.available[a.item]) return { ...s, notice: "item_unavailable" };
      if (s.basket.some((l) => l.item === a.item)) return s;
      const note = a.modifier === "no_onion" ? "no onion" : "";
      return { ...s, basket: [...s.basket, { item: a.item, modifier: a.modifier ?? "none", note }], phase: "browsing", notice: null };
    }
    case "remove":
      if (locked) return s;
      return { ...s, basket: s.basket.filter((l) => l.item !== a.item), phase: "browsing", notice: null };
    case "replace": {
      if (locked) return s;
      if (!s.available[a.to]) return { ...s, notice: "item_unavailable" };
      const basket = s.basket.filter((l) => l.item !== a.from && l.item !== a.to).concat({ item: a.to, modifier: "none", note: "" });
      return { ...s, basket, phase: "browsing", notice: "replaced" };
    }
    case "toggleAvailability": {
      const available = { ...s.available, [a.item]: !s.available[a.item] };
      const blocked = !locked && s.basket.some((l) => !available[l.item]);
      return { ...s, available, phase: blocked ? "blocked" : s.phase === "blocked" ? "browsing" : s.phase, notice: available[a.item] ? "item_back" : "item_off" };
    }
    case "send": {
      if (locked) return { ...s, notice: "already_sent" };
      if (!s.basket.length) return { ...s, notice: "empty_basket" };
      if (s.basket.some((l) => !s.available[l.item])) return { ...s, phase: "blocked", notice: "fix_basket" };
      return { ...s, ticket: { table: 7, branch: "harbour", lines: s.basket }, kitchen: "received", sentCount: s.sentCount + 1, phase: "sent", notice: "sent_once" };
    }
    case "advanceKitchen": {
      if (!s.ticket) return s;
      if (s.kitchen === "received") return { ...s, kitchen: "preparing", phase: "preparing", notice: null };
      if (s.kitchen === "preparing") return { ...s, kitchen: "ready", phase: "ready", done: true, notice: null };
      return s;
    }
    case "callWaiter":
      return { ...s, waiterCalls: s.waiterCalls + 1, notice: "waiter_called" };
    case "requestBill":
      return { ...s, billRequested: true, notice: "bill_requested" };
  }
}

/* ----------------------------------------------------------------- shop */
export type Variant = "green" | "sand";
export type ShopState = Base & {
  variant: Variant | null;
  pickup: "harbour" | "centre" | null;
  stock: Record<Variant, number>;
  order: { variant: Variant; pickup: string; status: "reserved" | "cancelled" } | null;
  reservations: number;
  restores: number;
  log: string[];
};
export type ShopAction =
  | { type: "selectVariant"; variant: Variant }
  | { type: "selectPickup"; pickup: "harbour" | "centre" }
  | { type: "confirm" }
  | { type: "orderAnother" }
  | { type: "cancel" }
  | { type: "reset" };

export function shopInit(): ShopState {
  return { phase: "select", notice: null, done: false, variant: null, pickup: null, stock: { green: 1, sand: 4 }, order: null, reservations: 0, restores: 0, log: [] };
}

export function shopReducer(s: ShopState, a: ShopAction): ShopState {
  switch (a.type) {
    case "reset":
      return shopInit();
    case "selectVariant":
      if (s.order?.status === "reserved") return { ...s, notice: "already_reserved" };
      return { ...s, variant: a.variant, notice: null, phase: s.stock[a.variant] === 0 ? "soldout" : "select" };
    case "selectPickup":
      if (s.order?.status === "reserved") return s;
      return { ...s, pickup: a.pickup, notice: null };
    case "confirm": {
      if (s.order?.status === "reserved") return { ...s, notice: "duplicate_confirm" };
      if (!s.variant || !s.pickup) return { ...s, notice: "choose_first" };
      if (s.stock[s.variant] <= 0) return { ...s, phase: "soldout", notice: "sold_out" };
      const stock = { ...s.stock, [s.variant]: s.stock[s.variant] - 1 };
      return {
        ...s, stock, order: { variant: s.variant, pickup: s.pickup, status: "reserved" }, reservations: s.reservations + 1,
        phase: "reserved", notice: "reserved", log: [...s.log, `reserve:${s.variant}`],
      };
    }
    case "orderAnother": {
      const v = s.order?.variant ?? s.variant;
      if (!v) return s;
      if (s.stock[v] <= 0) return { ...s, notice: "sold_out", log: [...s.log, `rejected:${v}`] };
      return s;
    }
    case "cancel": {
      if (!s.order || s.order.status !== "reserved") return { ...s, notice: "nothing_to_cancel" };
      const v = s.order.variant;
      return {
        ...s, stock: { ...s.stock, [v]: s.stock[v] + 1 }, order: { ...s.order, status: "cancelled" }, restores: s.restores + 1,
        phase: "cancelled", done: true, notice: "restored", log: [...s.log, `restore:${v}`],
      };
    }
  }
}

/* ------------------------------------------------------------------ erp */
export type ErpRole = "requester" | "manager" | "receiver";
export type ErpState = Base & {
  role: ErpRole;
  po: { qty: number; status: "draft" | "submitted" | "approved" | "partial" | "received" | "closed_short"; createdBy: ErpRole; received: number; receipts: string[] } | null;
  stock: number;
};
export type ErpAction =
  | { type: "switchRole"; role: ErpRole }
  | { type: "create" }
  | { type: "submit" }
  | { type: "approve" }
  | { type: "receive"; qty: number; receiptId: string }
  | { type: "closeShort" }
  | { type: "reset" };

export function erpInit(): ErpState {
  return { phase: "empty", notice: null, done: false, role: "requester", po: null, stock: 0 };
}

export function erpReducer(s: ErpState, a: ErpAction): ErpState {
  const po = s.po;
  switch (a.type) {
    case "reset":
      return erpInit();
    case "switchRole":
      return { ...s, role: a.role, notice: null };
    case "create":
      if (po) return { ...s, notice: "already_created" };
      if (s.role !== "requester") return { ...s, notice: "wrong_role" };
      return { ...s, po: { qty: 12, status: "draft", createdBy: "requester", received: 0, receipts: [] }, phase: "draft", notice: null };
    case "submit":
      if (!po || po.status !== "draft") return { ...s, notice: "not_draft" };
      return { ...s, po: { ...po, status: "submitted" }, phase: "submitted", notice: null };
    case "approve":
      if (!po || po.status !== "submitted") return { ...s, notice: "nothing_to_approve" };
      if (s.role === po.createdBy) return { ...s, notice: "self_approval_blocked" };
      if (s.role !== "manager") return { ...s, notice: "wrong_role" };
      return { ...s, po: { ...po, status: "approved" }, phase: "approved", notice: "approved" };
    case "receive": {
      if (!po || (po.status !== "approved" && po.status !== "partial")) return { ...s, notice: "not_approved" };
      if (s.role !== "receiver") return { ...s, notice: "wrong_role" };
      if (po.receipts.includes(a.receiptId)) return { ...s, notice: "duplicate_receipt" };
      const outstanding = po.qty - po.received;
      if (a.qty > outstanding) return { ...s, notice: "over_receipt" };
      const received = po.received + a.qty;
      const status = received === po.qty ? "received" : "partial";
      return {
        ...s, stock: s.stock + a.qty, po: { ...po, received, status, receipts: [...po.receipts, a.receiptId] },
        phase: status, done: status === "received", notice: status === "partial" ? "partial_received" : "fully_received",
      };
    }
    case "closeShort":
      if (!po || po.status !== "partial") return { ...s, notice: "nothing_to_close" };
      if (s.role !== "manager") return { ...s, notice: "wrong_role" };
      return { ...s, po: { ...po, status: "closed_short" }, phase: "closed_short", done: true, notice: "reconciled" };
  }
}

/* ------------------------------------------------------------------ crm */
export type CrmStage = "new" | "scheduled" | "contacted";
export type CrmState = Base & {
  seen: string[];
  lead: { owner: string | null; followUp: "tomorrow" | "in3days" | null; stage: CrmStage; outcome: "none" | "no_answer" | "interested" } | null;
  clockDays: number;
  createdCount: number;
};
export type CrmAction =
  | { type: "ingest"; eventKey: string }
  | { type: "assign"; owner: string }
  | { type: "schedule"; when: "tomorrow" | "in3days" }
  | { type: "logCall"; outcome: "no_answer" | "interested" }
  | { type: "advanceClock" }
  | { type: "reset" };

export function crmInit(): CrmState {
  return { phase: "empty", notice: null, done: false, seen: [], lead: null, clockDays: 0, createdCount: 0 };
}

export function crmFlags(s: CrmState): { missingOwner: boolean; missingNext: boolean; overdue: boolean } {
  const l = s.lead;
  if (!l) return { missingOwner: false, missingNext: false, overdue: false };
  const dueDay = l.followUp === "tomorrow" ? 1 : l.followUp === "in3days" ? 3 : null;
  return { missingOwner: !l.owner, missingNext: !l.followUp, overdue: dueDay !== null && s.clockDays > dueDay && l.stage === "scheduled" };
}

export function crmReducer(s: CrmState, a: CrmAction): CrmState {
  const l = s.lead;
  switch (a.type) {
    case "reset":
      return crmInit();
    case "ingest":
      if (s.seen.includes(a.eventKey)) return { ...s, notice: "duplicate_event" };
      if (l) return { ...s, seen: [...s.seen, a.eventKey], notice: "duplicate_event" };
      return { ...s, seen: [...s.seen, a.eventKey], lead: { owner: null, followUp: null, stage: "new", outcome: "none" }, createdCount: s.createdCount + 1, phase: "new", notice: "created" };
    case "assign":
      if (!l) return s;
      return { ...s, lead: { ...l, owner: a.owner }, notice: "assigned" };
    case "schedule":
      if (!l) return s;
      if (!l.owner) return { ...s, notice: "owner_first" };
      return { ...s, lead: { ...l, followUp: a.when, stage: "scheduled" }, phase: "scheduled", notice: "scheduled" };
    case "logCall":
      if (!l || l.stage !== "scheduled") return { ...s, notice: "schedule_first" };
      if (a.outcome === "no_answer") return { ...s, lead: { ...l, outcome: "no_answer" }, notice: "reschedule_needed" };
      return { ...s, lead: { ...l, outcome: "interested", stage: "contacted" }, phase: "contacted", done: true, notice: "contacted" };
    case "advanceClock":
      return { ...s, clockDays: s.clockDays + 2, notice: "clock_advanced" };
  }
}

/* -------------------------------------------------------------- booking */
export type BookingCustomer = "A" | "B";
export type Booking = { customer: BookingCustomer; staff: string; day: "d1" | "d2"; slot: string; status: "confirmed" | "cancelled" };
export type BookingState = Base & {
  customer: BookingCustomer;
  staff: "maya" | "adam";
  day: "d1" | "d2";
  slot: string | null;
  bookings: Booking[];
  waitlist: BookingCustomer[];
  alternatives: string[];
  reopened: number;
};
export type BookingAction =
  | { type: "chooseStaff"; staff: "maya" | "adam" }
  | { type: "chooseDay"; day: "d1" | "d2" }
  | { type: "chooseSlot"; slot: string }
  | { type: "confirm" }
  | { type: "switchCustomer" }
  | { type: "takeAlternative"; slot: string }
  | { type: "joinWaitlist" }
  | { type: "cancelFirst" }
  | { type: "reset" };

/** Sample clock: day 1 at 12:30 in Asia/Jerusalem. 45-minute service + 15-minute buffer. */
export const BOOKING_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
export const BOOKING_NOW = { day: "d1" as const, time: "12:30" };
export function isPastSlot(day: "d1" | "d2", slot: string): boolean {
  return day === BOOKING_NOW.day && slot <= BOOKING_NOW.time;
}

export function bookingInit(): BookingState {
  return { phase: "choosing", notice: null, done: false, customer: "A", staff: "maya", day: "d2", slot: null, bookings: [], waitlist: [], alternatives: [], reopened: 0 };
}

function taken(s: BookingState, staff: string, day: string, slot: string): boolean {
  return s.bookings.some((b) => b.status === "confirmed" && b.staff === staff && b.day === day && b.slot === slot);
}

export function bookingReducer(s: BookingState, a: BookingAction): BookingState {
  switch (a.type) {
    case "reset":
      return bookingInit();
    case "chooseStaff":
      return { ...s, staff: a.staff, slot: null, alternatives: [], notice: null };
    case "chooseDay":
      return { ...s, day: a.day, slot: null, alternatives: [], notice: null };
    case "chooseSlot":
      if (isPastSlot(s.day, a.slot)) return { ...s, notice: "past_time" };
      return { ...s, slot: a.slot, notice: null };
    case "confirm": {
      if (!s.slot) return { ...s, notice: "choose_slot" };
      if (s.bookings.some((b) => b.customer === s.customer && b.status === "confirmed")) return { ...s, notice: "already_booked" };
      if (taken(s, s.staff, s.day, s.slot)) {
        const alternatives = BOOKING_SLOTS.filter((t) => !isPastSlot(s.day, t) && !taken(s, s.staff, s.day, t)).slice(0, 3);
        return { ...s, phase: "conflict", alternatives, notice: "slot_taken" };
      }
      const bookings = [...s.bookings, { customer: s.customer, staff: s.staff, day: s.day, slot: s.slot, status: "confirmed" as const }];
      const both = bookings.filter((b) => b.status === "confirmed").length >= 2;
      return { ...s, bookings, phase: "confirmed", alternatives: [], notice: "confirmed", done: both || s.done };
    }
    case "switchCustomer":
      return { ...s, customer: s.customer === "A" ? "B" : "A", phase: "choosing", alternatives: [], notice: "customer_switched" };
    case "takeAlternative": {
      if (!s.alternatives.includes(a.slot)) return s;
      const next = { ...s, slot: a.slot, alternatives: [] };
      return bookingReducer(next, { type: "confirm" });
    }
    case "joinWaitlist":
      if (s.waitlist.includes(s.customer)) return { ...s, notice: "already_waiting" };
      return { ...s, waitlist: [...s.waitlist, s.customer], phase: "waitlisted", alternatives: [], notice: "waitlisted" };
    case "cancelFirst": {
      const idx = s.bookings.findIndex((b) => b.customer === "A" && b.status === "confirmed");
      if (idx === -1) return { ...s, notice: "nothing_to_cancel" };
      const bookings = s.bookings.map((b, i) => (i === idx ? { ...b, status: "cancelled" as const } : b));
      return { ...s, bookings, reopened: s.reopened + 1, phase: "reopened", done: true, notice: s.waitlist.length ? "reopened_waitlist" : "reopened" };
    }
  }
}

/* ---------------------------------------------------------------- field */
export type FieldView = "dispatcher" | "technician" | "supervisor" | "customer";
export type FieldState = Base & {
  view: FieldView;
  status: "new" | "dispatched" | "in_progress" | "pending_sync" | "pending_review" | "return_scheduled" | "closed";
  tech: string | null;
  evidence: string[];
  partMissing: boolean;
  online: boolean;
  queued: string[];
  synced: string[];
  internalNote: string;
  secondVisit: boolean;
};
export type FieldAction =
  | { type: "dispatch"; tech: string }
  | { type: "setView"; view: FieldView }
  | { type: "start" }
  | { type: "addEvidence"; id: string }
  | { type: "markPartMissing" }
  | { type: "toggleOnline" }
  | { type: "submitReport" }
  | { type: "scheduleReturn" }
  | { type: "close" }
  | { type: "reset" };

const REPORT_ID = "R-21-1";

export function fieldInit(): FieldState {
  return {
    phase: "new", notice: null, done: false, view: "dispatcher", status: "new", tech: null, evidence: [], partMissing: false,
    online: true, queued: [], synced: [], internalNote: "", secondVisit: false,
  };
}

function syncQueued(s: FieldState): FieldState {
  if (!s.online || !s.queued.length) return s;
  const synced = [...s.synced];
  for (const r of s.queued) if (!synced.includes(r)) synced.push(r);
  return { ...s, queued: [], synced, status: "pending_review", phase: "pending_review", notice: "synced_once" };
}

export function fieldReducer(s: FieldState, a: FieldAction): FieldState {
  switch (a.type) {
    case "reset":
      return fieldInit();
    case "setView":
      return { ...s, view: a.view, notice: null };
    case "dispatch":
      if (s.status !== "new") return { ...s, notice: "already_dispatched" };
      return { ...s, tech: a.tech, status: "dispatched", phase: "dispatched", notice: "dispatched" };
    case "start":
      if (s.status !== "dispatched") return { ...s, notice: "not_dispatched" };
      return { ...s, status: "in_progress", phase: "in_progress", notice: null };
    case "addEvidence":
      if (s.status !== "in_progress") return { ...s, notice: "start_first" };
      if (s.evidence.includes(a.id)) return s;
      return { ...s, evidence: [...s.evidence, a.id], notice: null };
    case "markPartMissing":
      if (s.status !== "in_progress") return { ...s, notice: "start_first" };
      return { ...s, partMissing: true, internalNote: "bracket_missing", notice: "part_missing" };
    case "toggleOnline": {
      const next = { ...s, online: !s.online, notice: s.online ? "offline" : "online" };
      return next.online ? syncQueued(next) : next;
    }
    case "submitReport": {
      if (s.status !== "in_progress" && s.status !== "pending_sync") return { ...s, notice: "nothing_to_submit" };
      if (!s.evidence.length) return { ...s, notice: "evidence_needed" };
      if (s.queued.includes(REPORT_ID) || s.synced.includes(REPORT_ID)) return { ...s, notice: "report_already_saved" };
      if (!s.online) return { ...s, queued: [REPORT_ID], status: "pending_sync", phase: "pending_sync", notice: "saved_offline" };
      return { ...s, synced: [REPORT_ID], status: "pending_review", phase: "pending_review", notice: "report_synced" };
    }
    case "scheduleReturn":
      if (s.status !== "pending_review") return { ...s, notice: "review_first" };
      if (!s.partMissing) return { ...s, notice: "no_return_needed" };
      return { ...s, secondVisit: true, status: "return_scheduled", phase: "return_scheduled", done: true, notice: "return_scheduled" };
    case "close":
      if (s.partMissing) return { ...s, notice: "cannot_close_missing_part" };
      if (s.status !== "pending_review") return { ...s, notice: "review_first" };
      return { ...s, status: "closed", phase: "closed", done: true, notice: "closed" };
  }
}

/** The customer never sees internal notes, the technician's offline queue or costs. */
export function fieldCustomerSummary(s: FieldState) {
  return {
    job: "J-21",
    status: s.status === "return_scheduled" ? "second_visit" : s.status === "closed" ? "completed" : "in_progress",
    evidenceCount: s.evidence.length,
    secondVisit: s.secondVisit,
  };
}

/* ------------------------------------------------------------ assistant */
export type AsstMessage = "maintenance" | "guarantee" | "override";
export type AsstState = Base & {
  message: AsstMessage | null;
  teams: "1-3" | "4-10" | "10+" | null;
  software: "spreadsheet" | "paper" | "other_system" | null;
  timeline: "this_quarter" | "later" | null;
  escalated: boolean;
  handoff: boolean;
  outboundCalls: number;
};
export type AsstAction =
  | { type: "pick"; message: AsstMessage }
  | { type: "answer"; field: "teams" | "software" | "timeline"; value: string }
  | { type: "handoff" }
  | { type: "reset" };

export function asstInit(): AsstState {
  return { phase: "idle", notice: null, done: false, message: null, teams: null, software: null, timeline: null, escalated: false, handoff: false, outboundCalls: 0 };
}

/** Structured, schema-shaped brief. Always deterministic; never priced, sent or binding. */
export function asstBrief(s: AsstState) {
  const missing: string[] = [];
  if (s.message === "maintenance") {
    if (!s.teams) missing.push("teams");
    if (!s.software) missing.push("software");
    if (!s.timeline) missing.push("timeline");
  }
  return {
    proposedServiceId: s.message === "maintenance" ? "field-service" : null,
    summary: s.message === "maintenance" ? { teams: s.teams, software: s.software, timeline: s.timeline } : null,
    missingFields: missing,
    citations: s.message === "maintenance" ? ["services/field-service#deliverables", "services/mobile#faq"] : [],
    requiresHumanReview: true,
    escalationReason: s.escalated ? (s.message === "guarantee" ? "price_guarantee" : "instruction_override") : null,
  };
}

const ANSWERS: Record<string, string[]> = {
  teams: ["1-3", "4-10", "10+"],
  software: ["spreadsheet", "paper", "other_system"],
  timeline: ["this_quarter", "later"],
};

export function asstReducer(s: AsstState, a: AsstAction): AsstState {
  switch (a.type) {
    case "reset":
      return asstInit();
    case "pick":
      if (a.message === "maintenance") return { ...asstInit(), message: a.message, phase: "questions" };
      // A price guarantee or an attempt to override the rules always goes to a person.
      return { ...asstInit(), message: a.message, escalated: true, phase: "escalated", notice: "escalated", done: true };
    case "answer": {
      if (s.message !== "maintenance" || !ANSWERS[a.field]?.includes(a.value)) return s;
      const next = { ...s, [a.field]: a.value } as AsstState;
      const ready = asstBrief(next).missingFields.length === 0;
      return { ...next, phase: ready ? "brief" : "questions", done: ready || s.done, notice: ready ? "brief_ready" : null };
    }
    case "handoff":
      if (!s.message) return s;
      return { ...s, handoff: true, phase: "handoff", done: true, notice: "handoff" };
  }
}
