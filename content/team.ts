import type { Locale } from "@/lib/i18n";

/**
 * The founder block on the About page. It stays hidden until the owner supplies the real details:
 * a photo (put the file in public/team/ and give its path, e.g. "/team/founder.jpg"), the name,
 * the role and 2–3 sentences in each language. Never fill this with invented or stock content.
 */
export type Founder = {
  photo: string;
  name: Record<Locale, string>;
  role: Record<Locale, string>;
  bio: Record<Locale, string>;
};

export const FOUNDER: Founder | null = null;
