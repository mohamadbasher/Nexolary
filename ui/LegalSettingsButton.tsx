"use client";

/**
 * "Privacy settings" button inside the privacy notice. It opens the same settings dialog as the footer button
 * (one dialog per page), so the choice and its wording stay in one place. Closing the dialog returns focus here.
 */
export default function LegalSettingsButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn btn-outline btn-sm" onClick={() => document.querySelector<HTMLButtonElement>("footer [data-consent-open]")?.click()}>
      {label}
    </button>
  );
}
