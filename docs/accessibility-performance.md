# Accessibility and performance — what was checked

## Automated / done
- Skip link, landmarks, one H1 per page, `lang` + `dir` per locale (tested in Playwright).
- Mobile menu: Escape closes and focus returns to the button (tested).
- No horizontal overflow at 320px (tested on home in all locales).
- Visible focus ring on all interactive elements; `prefers-reduced-motion` disables animations (CSS).
- Enquiry form: labelled fields, error summary (`role=alert`) that receives focus, closed-market notice as `role=status`, receipt heading receives focus.
- Demo state changes are announced through a polite live region.
- Contrast: token palette chosen for ≥ 4.5:1 body text on its backgrounds (not audited with a tool on every page).
- Public pages are static (SSG); no third-party scripts; fonts are self-hosted at build time by `next/font`.

## Not done (needs people or tools not available here)
- Human screen-reader review (NVDA / VoiceOver / TalkBack) — V07.
- 200% zoom and Windows high-contrast walk-through — V06 partial.
- Safari / Firefox / real phones — only Chromium (Playwright) was used — R06.
- Lighthouse / WebPageTest profiling with throttling; no field data exists yet — R05.
- Widths: screenshots at 360, 375, 390, 768, 1024, 1366, 1440, 1920; no overflow at 320–1920 on checked pages. Not every page was captured at every width.
