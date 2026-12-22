import { Kysely, PGliteDialect, PostgresDialect, sql, type Dialect } from "kysely";
import type { DB } from "./schema";

/**
 * DATABASE_URL:
 *   postgres://…        → PostgreSQL through a pg Pool (production).
 *   pglite:./.data/dev  → embedded Postgres in a local folder (development only).
 *   pglite:memory       → embedded, in-memory (tests).
 * With no DATABASE_URL, local development uses pglite:./.data/dev.
 * PGlite is refused on a hosted deployment so a demo database can never go live by accident.
 */
type Handle = { db: Kysely<DB>; dialect: Dialect; kind: "pg" | "pglite"; ready: Promise<void> };
const g = globalThis as unknown as { __nxDb?: Handle };

export function databaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (url) return url;
  if (process.env.VERCEL) throw new Error("DATABASE_URL is required on a hosted deployment.");
  return "pglite:./.data/dev";
}

async function makeDialect(url: string): Promise<{ dialect: Dialect; kind: Handle["kind"] }> {
  if (url.startsWith("pglite:")) {
    if (process.env.VERCEL) throw new Error("PGlite is for local development only.");
    const { PGlite } = await import("@electric-sql/pglite");
    const target = url.slice("pglite:".length);
    if (target !== "memory") (await import("node:fs")).mkdirSync(target, { recursive: true });
    const pglite = target === "memory" ? new PGlite() : new PGlite(target);
    await pglite.waitReady;
    return { dialect: new PGliteDialect({ pglite }), kind: "pglite" };
  }
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000 });
  return { dialect: new PostgresDialect({ pool }), kind: "pg" };
}

let pending: Promise<Handle> | null = null;

/** Lazily opens one database handle per process and applies migrations on first use. */
export function getDbHandle(): Promise<Handle> {
  if (g.__nxDb) return g.__nxDb.ready.then(() => g.__nxDb!);
  if (!pending) {
    pending = (async () => {
      const { dialect, kind } = await makeDialect(databaseUrl());
      const db = new Kysely<DB>({ dialect });
      const handle: Handle = { db, dialect, kind, ready: Promise.resolve() };
      g.__nxDb = handle;
      handle.ready = (async () => {
        // Auto-migrate locally. Hosted databases are migrated with `npm run db:migrate`.
        if (kind === "pglite" || process.env.NX_AUTO_MIGRATE === "1") {
          const { migrate } = await import("./migrate");
          await migrate(handle.db, dialect);
        }
      })();
      await handle.ready;
      return handle;
    })().catch((e) => { pending = null; g.__nxDb = undefined; throw e; });
  }
  return pending;
}

export async function getDb(): Promise<Kysely<DB>> {
  return (await getDbHandle()).db;
}

export { sql };
