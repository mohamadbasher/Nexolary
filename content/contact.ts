/**
 * Public contact paths. Taken from the live site (v1-legacy). The owner must
 * confirm ownership before launch; set `verified: false` to hide a path.
 * The WhatsApp link carries only a generic, localized label — never user data.
 */
export const CONTACT = {
  email: { value: "info@nexolary.com", verified: true },
  phone: { display: "+972 52-995-0500", tel: "+972529950500", verified: true },
  whatsapp: { number: "972529950500", verified: true },
} as const;

export function whatsappHref(label: string): string {
  return `https://wa.me/${CONTACT.whatsapp.number}?text=${encodeURIComponent(label)}`;
}
