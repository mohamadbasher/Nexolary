"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";
import { pageKeyOf } from "@/lib/events";

/** A real contact link that counts channel intent (contact_click, anonymous) — see lib/analytics.ts. */
export default function ContactLink(props: {
  channel: "email" | "phone" | "whatsapp"; href: string; locale: string; external?: boolean; className?: string;
  /** Which button was used, e.g. "float" for the floating WhatsApp button. */
  variant?: string; label?: string; children: ReactNode;
}) {
  return (
    <a
      href={props.href}
      className={props.className}
      aria-label={props.label}
      target={props.external ? "_blank" : undefined}
      rel={props.external ? "noopener noreferrer" : undefined}
      onClick={() => track("contact_click", { channel: props.channel, locale: props.locale, page: pageKeyOf(location.pathname), ...(props.variant ? { variant: props.variant } : {}) })}
    >
      {props.children}
    </a>
  );
}
