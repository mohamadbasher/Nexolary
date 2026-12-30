/**
 * Site-wide switches.
 *
 * DEMOS_VISIBLE: the interactive demos are hidden while they are reworked (owner's decision, 2026-12-23;
 * see docs/future-notes.md). While false:
 * - The "Demos" menu and footer links are gone.
 * - Every "Try a demo", "Try the workflow" and "Open the demo" button is gone.
 * - The demo boxes on service and industry pages are gone.
 * - The demo question in the home FAQ is gone.
 * - The demo on campaign previews is gone.
 * - The /demos pages answer 404 and are left out of the sitemap.
 * The demo code and texts stay in place. Set it to true to bring everything back.
 */
export const DEMOS_VISIBLE = false;

/**
 * MARKETING_OPT_IN: the optional marketing box on the enquiry form. Hidden until a channel, wording and a working
 * way to stop are approved (owner's decision 2026-12-30; privacy notice P12, package U06/U07). While false the form
 * does not show it and the server records every enquiry's marketing permission as "no", whatever is sent.
 */
export const MARKETING_OPT_IN = false;
