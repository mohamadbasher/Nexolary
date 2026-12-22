import { betterAuth } from "better-auth";
import { headers } from "next/headers";
import { getDbHandle } from "./db";
import { authOptions } from "./auth-options";
import type { Role } from "./schema";
import { redirect } from "next/navigation";

function build(dialect: Parameters<typeof authOptions>[0]) {
  return betterAuth(authOptions(dialect));
}
type Auth = ReturnType<typeof build>;
const g = globalThis as unknown as { __nxAuth?: Promise<Auth> };

export function getAuth(): Promise<Auth> {
  if (!g.__nxAuth) {
    g.__nxAuth = (async () => {
      const h = await getDbHandle();
      const auth = build(h.dialect);
      if (h.kind === "pglite") {
        const { seedDevIfEmpty } = await import("./dev-seed");
        await seedDevIfEmpty(auth, h.db);
      }
      return auth;
    })().catch((e) => { g.__nxAuth = undefined; throw e; });
  }
  return g.__nxAuth;
}

export type Staff = { userId: string; email: string; name: string; role: Role; twoFactor: boolean };

/** Current staff member from the session cookie, or null. Inactive staff are treated as signed out. */
export async function currentStaff(): Promise<Staff | null> {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { getDb } = await import("./db");
  const db = await getDb();
  const row = await db.selectFrom("staff").select(["role", "display_name", "active"]).where("user_id", "=", session.user.id).executeTakeFirst();
  if (!row || !row.active) return null;
  return {
    userId: session.user.id, email: session.user.email, name: row.display_name, role: row.role,
    twoFactor: Boolean((session.user as { twoFactorEnabled?: boolean | null }).twoFactorEnabled),
  };
}

/**
 * For staff pages: the signed-in staff member, or a redirect to the login page.
 * Pages must not rely on the layout's check — Next.js renders layout and page in parallel.
 */
export async function requireStaff(): Promise<Staff> {
  const s = await currentStaff();
  if (!s) redirect("/admin/login");
  return s;
}

/** Creates a staff login (owner-only operation; used by scripts and the team page). */
export async function provisionStaff(input: { email: string; name: string; role: Role; password: string }) {
  const auth = await getAuth();
  const ctx = await auth.$context;
  const email = input.email.trim().toLowerCase();
  const existing = await ctx.internalAdapter.findUserByEmail(email);
  if (existing) throw new Error("A login with this email already exists.");
  const hash = await ctx.password.hash(input.password);
  const user = await ctx.internalAdapter.createUser({ email, name: input.name, emailVerified: true }, { method: "admin" });
  await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: hash });
  const { getDb } = await import("./db");
  const db = await getDb();
  await db.insertInto("staff").values({ user_id: user.id, role: input.role, display_name: input.name }).execute();
  return user.id;
}
