import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { sql, type Dialect, type Kysely } from "kysely";
import type { DB } from "./schema";

/** Applies better-auth tables, then each migrations/*.sql file once, in name order. */
export async function migrate(db: Kysely<DB>, dialect: Dialect): Promise<string[]> {
  const applied: string[] = [];
  const { getMigrations } = await import("better-auth/db/migration");
  const { authOptions } = await import("./auth-options");
  const { runMigrations, toBeCreated, toBeAdded } = await getMigrations(authOptions(dialect));
  if (toBeCreated.length || toBeAdded.length) {
    await runMigrations();
    applied.push("better-auth");
  }
  await sql`CREATE TABLE IF NOT EXISTS _nx_migration (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`.execute(db);
  const done = new Set((await sql<{ name: string }>`SELECT name FROM _nx_migration`.execute(db)).rows.map((r) => r.name));
  const dir = join(process.cwd(), "migrations");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(file)) continue;
    const text = readFileSync(join(dir, file), "utf8");
    await db.transaction().execute(async (tx) => {
      // One statement at a time: the embedded driver does not accept multi-statement strings.
      for (const stmt of splitSql(text)) await sql.raw(stmt).execute(tx);
      await sql`INSERT INTO _nx_migration (name) VALUES (${file})`.execute(tx);
    });
    applied.push(file);
  }
  return applied;
}

/** Splits a migration on statement-ending semicolons and drops comment-only chunks. */
export function splitSql(text: string): string[] {
  return text
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);
}
