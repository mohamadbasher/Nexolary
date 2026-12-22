/**
 * Creates a staff login with a random one-time password, printed once to this terminal.
 * Usage: npm run admin:provision -- --email you@company.com --name "Your Name" --role owner
 * Roles: owner | sales | editor | analyst. Stop `npm run dev` first when using the local database.
 */
import { randomBytes } from "node:crypto";

const args = process.argv.slice(2);
const get = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const email = get("email");
const name = get("name");
const role = (get("role") || "sales") as "owner" | "sales" | "editor" | "analyst";
if (!email || !name || !["owner", "sales", "editor", "analyst"].includes(role)) {
  console.error('Usage: npm run admin:provision -- --email you@company.com --name "Name" --role owner|sales|editor|analyst');
  process.exit(1);
}
const { provisionStaff } = await import("../server/auth");
const password = randomBytes(12).toString("base64url");
await provisionStaff({ email, name, role, password });
console.log(`Created ${role} login for ${email}.`);
console.log(`One-time password (shown once, change it by enabling 2FA and rotating): ${password}`);
process.exit(0);
