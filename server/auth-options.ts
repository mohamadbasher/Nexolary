import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import type { Dialect } from "kysely";
import type { BetterAuthOptions } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";

/** In local development a random secret is kept in .data (gitignored). Hosted deployments must set BETTER_AUTH_SECRET. */
function authSecret(): string {
  const env = process.env.BETTER_AUTH_SECRET?.trim();
  if (env && env.length >= 32) return env;
  if (process.env.VERCEL || process.env.NODE_ENV === "production" && process.env.NX_LOCAL_PROD !== "1") {
    throw new Error("BETTER_AUTH_SECRET (32+ characters) is required.");
  }
  const dir = join(process.cwd(), ".data");
  const file = join(dir, "auth-secret.local");
  if (!existsSync(file)) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, randomBytes(32).toString("hex"), { mode: 0o600 });
  }
  return readFileSync(file, "utf8").trim();
}

export function authOptions(dialect: Dialect) {
  const baseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL_LOCAL || "http://localhost:3400";
  return {
    appName: "Nexolary Admin",
    baseURL,
    basePath: "/api/auth",
    secret: authSecret(),
    database: { dialect, type: "postgres" as const },
    // Staff accounts are provisioned by the owner (npm run admin:provision). Public sign-up is off.
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12, maxPasswordLength: 128 },
    session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 60 },
    rateLimit: { enabled: true, window: 60, max: 30, customRules: { "/sign-in/email": { window: 300, max: 8 }, "/two-factor/verify-totp": { window: 300, max: 8 } } },
    trustedOrigins: [baseURL, "http://localhost:3400", "http://localhost:3000"],
    advanced: { cookiePrefix: "nx" },
    plugins: [twoFactor({ issuer: "Nexolary" }), nextCookies()],
  } satisfies BetterAuthOptions;
}
