// Release check for the legal pages: `npm run check:legal`.
// Exits 1 (HOLD) while any approved fact is missing, a placeholder, or the site does not match the text.
// Run it before every deploy that includes the legal pages (docs/release.md). It does not run inside `next build`.
import { LEGAL_FACTS } from "../content/legal/facts.ts";
import { legalReleaseProblems } from "../lib/legal-release.ts";

const problems = legalReleaseProblems(LEGAL_FACTS);
if (problems.length) {
  console.log(`HOLD — the legal pages are not ready to publish (${problems.length} open items):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exit(1);
}
console.log("READY — every required legal fact is confirmed and the site matches the texts.");
