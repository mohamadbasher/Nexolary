"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes } from "node:crypto";
import { getAuth, currentStaff, provisionStaff, type Staff } from "@/server/auth";
import { getDb } from "@/server/db";
import { addNote, assignLead, changeStage, setNextAction } from "@/server/leads";
import { can, type Action } from "@/server/permissions";
import { retryJob, runOutbox } from "@/server/outbox";
import { getDict } from "@/content";
import { isLocale } from "@/lib/i18n";
import { containsPrice, readPath } from "@/lib/content-guard";
import type { Role, Stage } from "@/server/schema";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");

async function need(action: Action): Promise<Staff> {
  const s = await currentStaff();
  if (!s) redirect("/admin/login");
  if (!can(s.role, action)) redirect("/admin?err=forbidden");
  return s;
}

/* ---------- auth ---------- */
export async function loginAction(fd: FormData) {
  const auth = await getAuth();
  const email = str(fd, "email").trim().toLowerCase();
  // Only active staff may sign in. Checked before the password so a removed member gets the same generic error.
  const db = await getDb();
  const member = await db.selectFrom("staff").innerJoin("user", "user.id", "staff.user_id")
    .select(["staff.active"]).where("user.email", "=", email).executeTakeFirst();
  let twoFactor = false;
  let ok = false;
  if (member?.active) {
    try {
      const res = await auth.api.signInEmail({ body: { email, password: str(fd, "password") }, headers: await headers() });
      twoFactor = Boolean((res as { twoFactorRedirect?: boolean }).twoFactorRedirect);
      ok = true;
    } catch { ok = false; }
  }
  if (!ok) redirect("/admin/login?err=1");
  redirect(twoFactor ? "/admin/login?step=totp" : "/admin");
}

export async function totpAction(fd: FormData) {
  const auth = await getAuth();
  let ok = false;
  try {
    await auth.api.verifyTOTP({ body: { code: str(fd, "code").replace(/\s/g, "") }, headers: await headers() });
    ok = true;
  } catch { ok = false; }
  redirect(ok ? "/admin" : "/admin/login?step=totp&err=1");
}

export async function logoutAction() {
  const auth = await getAuth();
  await auth.api.signOut({ headers: await headers() }).catch(() => {});
  redirect("/admin/login");
}

/* ---------- leads ---------- */
function back(id: string, r: { ok: boolean; error?: string }) {
  revalidatePath(`/admin/leads/${id}`);
  redirect(`/admin/leads/${id}?${r.ok ? "ok=1" : `err=${r.error}`}`);
}

export async function stageAction(fd: FormData) {
  const s = await need("leads.edit");
  const id = str(fd, "id");
  const r = await changeStage(await getDb(), s, id, Number(str(fd, "version")), str(fd, "to") as Stage, str(fd, "note"));
  back(id, r);
}

export async function assignAction(fd: FormData) {
  const s = await need("leads.assign");
  const id = str(fd, "id");
  const r = await assignLead(await getDb(), s, id, Number(str(fd, "version")), str(fd, "assignee") || null);
  back(id, r);
}

export async function nextAction(fd: FormData) {
  const s = await need("leads.edit");
  const id = str(fd, "id");
  const r = await setNextAction(await getDb(), s, id, Number(str(fd, "version")), str(fd, "text"), str(fd, "at") || null);
  back(id, r);
}

export async function noteAction(fd: FormData) {
  const s = await need("leads.edit");
  const id = str(fd, "id");
  const r = await addNote(await getDb(), s, id, str(fd, "body"));
  back(id, r);
}

/* ---------- outbox ---------- */
export async function retryAction(fd: FormData) {
  const s = await need("outbox.retry");
  await retryJob(await getDb(), str(fd, "job"), s.userId);
  revalidatePath("/admin/outbox");
  redirect("/admin/outbox?ok=1");
}

export async function runOutboxAction() {
  await need("outbox.retry");
  await runOutbox(await getDb());
  revalidatePath("/admin/outbox");
  redirect("/admin/outbox?ok=1");
}

/* ---------- content review ---------- */
export async function proposeContentAction(fd: FormData) {
  const s = await need("content.draft");
  const locale = str(fd, "locale");
  const key = str(fd, "key").trim();
  const value = str(fd, "value").trim();
  if (!isLocale(locale) || readPath(getDict(locale), key) === undefined || !value || value.length > 2000) redirect("/admin/content?err=badKey");
  if (containsPrice(value)) redirect("/admin/content?err=price");
  const db = await getDb();
  await db.insertInto("content_revision").values({ locale, key, value, author: s.userId }).execute();
  await db.insertInto("audit_event").values({ actor: s.userId, action: "content.propose", target: `${locale}:${key}`, detail: "{}" }).execute();
  revalidatePath("/admin/content");
  redirect("/admin/content?ok=1");
}

export async function reviewContentAction(fd: FormData) {
  const s = await need("content.approve");
  const id = str(fd, "id");
  const op = str(fd, "op");
  const db = await getDb();
  const rev = await db.selectFrom("content_revision").selectAll().where("id", "=", id).executeTakeFirst();
  if (!rev) redirect("/admin/content?err=badKey");
  if (op === "approve") {
    if (rev.author === s.userId) redirect("/admin/content?err=self");
    await db.updateTable("content_revision").set({ status: "approved", approved_by: s.userId, approved_at: new Date() }).where("id", "=", id).where("status", "=", "draft").execute();
  } else {
    await db.updateTable("content_revision").set({ status: "rolled_back" }).where("id", "=", id).execute();
  }
  await db.insertInto("audit_event").values({ actor: s.userId, action: `content.${op === "approve" ? "approve" : "rollback"}`, target: `rev:${id}`, detail: "{}" }).execute();
  revalidatePath("/admin/content");
  redirect("/admin/content?ok=1");
}

/* ---------- team ---------- */
export async function addStaffAction(_prev: unknown, fd: FormData): Promise<{ ok: boolean; password?: string; error?: string }> {
  const s = await need("team.manage");
  const role = str(fd, "role") as Role;
  if (!["owner", "sales", "editor", "analyst"].includes(role)) return { ok: false, error: "role" };
  const email = str(fd, "email").trim();
  const name = str(fd, "name").trim().slice(0, 80);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name) return { ok: false, error: "input" };
  const password = randomBytes(12).toString("base64url");
  try {
    const userId = await provisionStaff({ email, name, role, password });
    const db = await getDb();
    await db.insertInto("audit_event").values({ actor: s.userId, action: "team.add", target: `user:${userId}`, detail: JSON.stringify({ role }) }).execute();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "error" };
  }
  revalidatePath("/admin/team");
  return { ok: true, password };
}

export async function toggleStaffAction(fd: FormData) {
  const s = await need("team.manage");
  const userId = str(fd, "user");
  if (userId === s.userId) redirect("/admin/team?err=self");
  const db = await getDb();
  const active = str(fd, "active") === "1";
  await db.updateTable("staff").set({ active }).where("user_id", "=", userId).execute();
  if (!active) await db.deleteFrom("session" as never).where("userId" as never, "=", userId as never).execute().catch(() => {});
  await db.insertInto("audit_event").values({ actor: s.userId, action: active ? "team.activate" : "team.deactivate", target: `user:${userId}`, detail: "{}" }).execute();
  revalidatePath("/admin/team");
  redirect("/admin/team?ok=1");
}

/* ---------- security (own account) ---------- */
export async function enable2faAction(_prev: unknown, fd: FormData): Promise<{ stage: "verify" | "done" | "error"; uri?: string; secret?: string; backup?: string[] }> {
  await need("security.self");
  const auth = await getAuth();
  try {
    const r = await auth.api.enableTwoFactor({ body: { password: str(fd, "password") }, headers: await headers() });
    if (r.method !== "totp") return { stage: "error" };
    const uri = r.totpURI;
    const secret = new URL(uri).searchParams.get("secret") ?? "";
    return { stage: "verify", uri, secret, backup: r.backupCodes };
  } catch {
    return { stage: "error" };
  }
}

export async function confirm2faAction(_prev: unknown, fd: FormData): Promise<{ ok: boolean }> {
  await need("security.self");
  const auth = await getAuth();
  try {
    await auth.api.verifyTOTP({ body: { code: str(fd, "code").replace(/\s/g, "") }, headers: await headers() });
    revalidatePath("/admin/security");
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/** Records that the person withdrew marketing permission (new consent row; history is kept). */
export async function withdrawMarketingAction(fd: FormData) {
  const s = await need("leads.edit");
  const id = str(fd, "id");
  const db = await getDb();
  const lead = await db.selectFrom("lead").select(["assignee", "locale"]).where("id", "=", id).executeTakeFirst();
  const { canSeeLead } = await import("@/server/permissions");
  if (!lead || !canSeeLead(s.role, s.userId, lead.assignee)) redirect("/admin?err=forbidden");
  await db.insertInto("consent_record").values({ lead_id: id, kind: "marketing", granted: false, text_version: "withdrawn-by-request", locale: lead.locale }).execute();
  await db.insertInto("lead_event").values({ lead_id: id, actor: s.userId, kind: "marketing_withdrawn", detail: "{}" }).execute();
  revalidatePath(`/admin/leads/${id}`);
  redirect(`/admin/leads/${id}?ok=1`);
}
