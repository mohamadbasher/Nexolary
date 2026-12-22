import { notFound } from "next/navigation";

// Any depth, any name: always the localized 404 inside the locale layout.
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

/** Any unknown path under a locale renders the localized 404. */
export default function CatchAll() {
  notFound();
}
