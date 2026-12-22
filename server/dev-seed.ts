import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import type { Kysely } from "kysely";
import type { DB } from "./schema";
import type { getAuth } from "./auth";

/**
 * Local development only (PGlite). When there are no staff yet, creates an owner
 * and a sales login with random passwords and writes them once to .data/FIRST-LOGIN.local.txt
 * (gitignored). Nothing here runs against a hosted database.
 */
export async function seedDevIfEmpty(auth: Awaited<ReturnType<typeof getAuth>>, db: Kysely<DB>) {
  const count = await db.selectFrom("staff").select(db.fn.countAll<number>().as("n")).executeTakeFirst();
  if (Number(count?.n ?? 0) > 0) return;
  const ctx = await auth.$context;
  const pw = () => randomBytes(12).toString("base64url");
  const people = [
    { email: "owner@nexolary.local", name: "Owner (local)", role: "owner" as const, password: pw() },
    { email: "sales@nexolary.local", name: "Sales (local)", role: "sales" as const, password: pw() },
  ];
  for (const p of people) {
    if (await ctx.internalAdapter.findUserByEmail(p.email)) continue;
    const user = await ctx.internalAdapter.createUser({ email: p.email, name: p.name, emailVerified: true }, { method: "admin" });
    await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: await ctx.password.hash(p.password) });
    await db.insertInto("staff").values({ user_id: user.id, role: p.role, display_name: p.name }).execute();
  }
  const dir = join(process.cwd(), ".data");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const text = [
    "Nexolary admin — LOCAL development logins (fictional, this computer only).",
    "Open http://localhost:3400/admin",
    "",
    ...people.map((p) => `${p.role.padEnd(6)} ${p.email}  password: ${p.password}`),
    "",
    "These exist only in the local database in .data/. Delete .data/ to start fresh.",
  ].join("\n");
  writeFileSync(join(dir, "FIRST-LOGIN.local.txt"), text, { mode: 0o600 });
  console.log("\n[nexolary] Local admin logins were created. See .data/FIRST-LOGIN.local.txt\n");
}
