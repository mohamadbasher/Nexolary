// Generates public/og/{ar,he,en}.png (1200x630): dark theme + the original Nexolary logo. Run: node scripts/make-og.mjs
import sharp from "sharp";
const T = {
  en: { dir: "ltr", h: ["From first enquiry", "to final delivery"], s: "Websites, apps and business systems", font: "Segoe UI, Arial" },
  ar: { dir: "rtl", h: ["من أول استفسار", "حتى تسليم الطلب"], s: "مواقع وتطبيقات وأنظمة إدارة للشركات", font: "Segoe UI, Tahoma, Arial" },
  he: { dir: "rtl", h: ["מהפנייה הראשונה", "ועד למסירה"], s: "אתרים, אפליקציות ומערכות לעסקים", font: "Segoe UI, Arial" },
};
const logo = await sharp("public/brand/nexolary-logo.png").resize({ width: 340 }).png().toBuffer();
for (const [loc, t] of Object.entries(T)) {
  const rtl = t.dir === "rtl";
  const x = rtl ? 1100 : 100;
  const anchor = "start"; // with direction=rtl, "start" is the right edge
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <pattern id="g" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M56 0H0V56" fill="none" stroke="#ffffff" stroke-opacity="0.04"/></pattern>
    <radialGradient id="a" cx="0.85" cy="0" r="0.7"><stop offset="0" stop-color="#7c5cff" stop-opacity="0.45"/><stop offset="1" stop-color="#7c5cff" stop-opacity="0"/></radialGradient>
    <radialGradient id="b" cx="0.05" cy="0.9" r="0.6"><stop offset="0" stop-color="#21d4fd" stop-opacity="0.25"/><stop offset="1" stop-color="#21d4fd" stop-opacity="0"/></radialGradient>
    <linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#8b6cff"/><stop offset="1" stop-color="#21d4fd"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#07070f"/><rect width="1200" height="630" fill="url(#g)"/>
  <rect width="1200" height="630" fill="url(#a)"/><rect width="1200" height="630" fill="url(#b)"/>
  <text x="${x}" y="300" font-family="${t.font}" font-size="76" font-weight="800" fill="#eeeef8" text-anchor="${anchor}" direction="${t.dir}">${t.h[0]}</text>
  <text x="${x}" y="395" font-family="${t.font}" font-size="76" font-weight="800" fill="url(#t)" text-anchor="${anchor}" direction="${t.dir}">${t.h[1]}</text>
  <text x="${x}" y="480" font-family="${t.font}" font-size="34" fill="#a6a6c4" text-anchor="${anchor}" direction="${t.dir}">${t.s}</text>
  <text x="${x}" y="560" font-family="Segoe UI, Arial" font-size="26" fill="#21d4fd" text-anchor="${rtl ? "end" : "start"}" direction="ltr">nexolary.com</text>
</svg>`;
  const left = rtl ? 1100 - 340 : 100;
  await sharp(Buffer.from(svg)).composite([{ input: logo, left, top: 70 }]).png().toFile(`public/og/${loc}.png`);
  console.log("wrote", loc);
}
