/**
 * Applies database migrations to DATABASE_URL (better-auth tables + migrations/*.sql).
 * Usage: DATABASE_URL=postgres://… npm run db:migrate
 * Never prints the connection string.
 */
process.env.NX_AUTO_MIGRATE = "1";
const { getDbHandle } = await import("../server/db");
const h = await getDbHandle();
console.log(`Migrations applied (${h.kind}).`);
await h.db.destroy();
