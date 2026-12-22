"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

/** A real contact link that records channel intent (contact_click) when analytics consent is on. */
export default function ContactLink(props: {
  channel: "email" | "phone" | "whatsapp"; href: string; locale: string; external?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <a
      href={props.href}
      className={props.className}
      target={props.external ? "_blank" : undefined}
      rel={props.external ? "noopener noreferrer" : undefined}
      onClick={() => track("contact_click", { channel: props.channel, locale: props.locale })}
    >
      {props.children}
    </a>
  );
}
