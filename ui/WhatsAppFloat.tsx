import ContactLink from "./ContactLink";

/**
 * Floating WhatsApp button on every public page (bottom corner on the reading-end side).
 * Opens the visitor's own WhatsApp with a short, generic greeting — no user data is added.
 */
export default function WhatsAppFloat({ locale, href, label }: { locale: string; href: string; label: string }) {
  return (
    <div className="wa-float">
      <ContactLink locale={locale} channel="whatsapp" variant="float" href={href} external label={label} className="wa-btn">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
          <path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.3.6 4.5 1.8 6.4L3.2 29l7.2-1.9c1.8 1 3.8 1.5 5.9 1.5h0c7 0 12.7-5.7 12.7-12.7S23 3 16 3Zm0 23.3c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.3 1.1 1.1-4.2-.3-.4c-1-1.6-1.6-3.5-1.6-5.5 0-5.8 4.8-10.5 10.7-10.5s10.6 4.7 10.6 10.5S21.8 26.3 16 26.3Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.8 1.2 3.2 1.4 3.5c.2.2 2.3 3.6 5.7 5 2.1.9 3 .9 4 .8.7-.1 1.9-.8 2.2-1.5s.3-1.3.2-1.5c-.1-.1-.3-.2-.6-.3Z" />
        </svg>
        <span className="wa-tip" aria-hidden="true">{label}</span>
      </ContactLink>
    </div>
  );
}
