// Runs the production build on this computer with the local embedded database.
// Never use this on a server: hosted deployments need DATABASE_URL and BETTER_AUTH_SECRET.
import { spawn } from "node:child_process";
const env = { ...process.env, NX_LOCAL_PROD: "1", DATABASE_URL: process.env.DATABASE_URL || "pglite:./.data/dev" };
const child = spawn(process.platform === "win32" ? "npx.cmd" : "npx", ["next", "start", "-p", process.env.PORT || "3400"], { env, stdio: "inherit", shell: process.platform === "win32" });
child.on("exit", (code) => process.exit(code ?? 0));
