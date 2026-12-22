import Image from "next/image";

/** The Nexolary mark only (square, transparent). */
export function Symbol({ size = 30 }: { size?: number; tone?: "light" | "dark" | "mono" }) {
  return <Image src="/brand/nexolary-mark.png" alt="" width={size} height={size} aria-hidden="true" style={{ width: size, height: size }} />;
}

/** Full Nexolary logo (mark + wordmark) — the company's original artwork. */
export function Logo({ height = 40, priority = false }: { height?: number; priority?: boolean; tone?: "light" | "dark" }) {
  const width = Math.round((height * 480) / 130);
  return <Image src="/brand/nexolary-logo.png" alt="Nexolary" width={width} height={height} priority={priority} className="logo-img" style={{ width, height }} />;
}
