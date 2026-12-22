import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { betterAuth } from "better-auth";
import type { Kysely, Dialect } from "kysely";
import type { DB } from "@/server/schema";
import { authOptions } from "@/server/auth-options";
import { freshDb } from "./helpers";

let db: Kysely<DB>;
let dialect: Dialect;
let close: () => Promise<void>;
beforeAll(async () => { ({ db, dialect, close } = await freshDb()); });
afterAll(async () => { await close(); });

describe("A07 staff login", () => {
  it("public sign-up is disabled; provisioned users can sign in; wrong passwords fail", async () => {
    const auth = betterAuth(authOptions(dialect));
    await expect(auth.api.signUpEmail({ body: { email: "x@test.local", password: "a-long-password-123", name: "x" } })).rejects.toBeTruthy();
    const ctx = await auth.$context;
    const user = await ctx.internalAdapter.createUser({ email: "staff@test.local", name: "Staff", emailVerified: true }, { method: "admin" });
    await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: await ctx.password.hash("correct-horse-battery") });
    const ok = await auth.api.signInEmail({ body: { email: "staff@test.local", password: "correct-horse-battery" } });
    expect(ok.user.id).toBe(user.id);
    await expect(auth.api.signInEmail({ body: { email: "staff@test.local", password: "wrong-password-000" } })).rejects.toBeTruthy();
    const stored = await db.selectFrom("account" as never).select("password" as never).executeTakeFirst() as { password: string };
    expect(stored.password).not.toContain("correct-horse");
  });
});
