import { describe, expect, it } from "vitest";
import { allowedTransitions, can, canSeeLead, suppress, transitionNeeds } from "@/server/permissions";

describe("A01 roles", () => {
  it("separates duties", () => {
    expect(can("owner", "team.manage")).toBe(true);
    expect(can("sales", "team.manage")).toBe(false);
    expect(can("sales", "leads.viewAll")).toBe(false);
    expect(can("editor", "leads.view")).toBe(false);
    expect(can("editor", "content.approve")).toBe(false);
    expect(can("analyst", "leads.view")).toBe(false);
    expect(can("analyst", "insights.view")).toBe(true);
  });
  it("sales see only their own leads", () => {
    expect(canSeeLead("sales", "u1", "u1")).toBe(true);
    expect(canSeeLead("sales", "u1", "u2")).toBe(false);
    expect(canSeeLead("sales", "u1", null)).toBe(false);
    expect(canSeeLead("owner", "u1", null)).toBe(true);
    expect(canSeeLead("analyst", "u1", "u1")).toBe(false);
  });
});

describe("stage rules", () => {
  it("allows only forward moves and owner-only reopen", () => {
    expect(allowedTransitions("new", "sales")).toEqual(["contacted", "lost"]);
    expect(allowedTransitions("won", "owner")).toEqual([]);
    expect(allowedTransitions("lost", "sales")).toEqual([]);
    expect(allowedTransitions("lost", "owner")).toEqual(["contacted"]);
  });
  it("needs reasons and proof", () => {
    expect(transitionNeeds("new", "lost")).toBe("reason");
    expect(transitionNeeds("proposal_sent", "won")).toBe("proof");
    expect(transitionNeeds("new", "contacted")).toBeNull();
  });
  it("suppresses small cells", () => {
    expect(suppress(3)).toBe("<5");
    expect(suppress(0)).toBe("0");
    expect(suppress(12)).toBe("12");
  });
});
