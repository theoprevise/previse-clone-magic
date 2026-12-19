# Project rules

- Admin password recovery uses Supabase Auth email links and a session-required reset page; passwords are never retrieved or assigned by staff.

- Cookie preferences use the shared per-purpose consent module, but RB2B loads for every visitor right after page load with no consent gate — owner's explicit choice so RB2B can validate the script.

- Search Console data is fetched only by the `search-console-sync` edge function (daily pg_cron + admin "Refresh now") and stored in the single-row `search_console_state` table; the admin UI reads that row and never calls Google directly — keeps connector credentials server-side and avoids per-pageview API quota use.
- The Search Console property is resolved at runtime from the verified `/sites` list (never hardcoded); if several match, the admin picks one and the choice is revalidated on every refresh.
- The app runs on TanStack Start with SSR: each public page's title, description, self-referencing canonical, robots and OG tags live in its `src/routes/*.tsx` `head()` (utility/print/admin/thank-you pages set noindex); `SEOHead` renders nothing and is kept only so page markup compiles — client-only head tags are invisible to crawlers.
- `src/server.ts` permanently (301) redirects `www.` and trailing-slash URLs to the apex slashless URL before routing — one canonical URL per page for search engines.
- Page components must not touch window/document/storage during render or in useState initializers; read them in useEffect — pages are rendered on the server first.
- Learning Center articles live as data in `src/lib/learning-center.ts` and render via `/learn` and `/learn/$slug`; new articles must also be added to `public/sitemap.xml` (static) — keeps SEO pages server-rendered from one source.
- Learning Center section links and inquiry CTAs are optional article data rendered as crawlable links; investor inquiries target the existing DSCR form anchor — avoids duplicating forms or changing other articles' CTAs.
- Blog routes share public server-function queries and a DOM-independent HTML sanitizer; never use a browser DOM sanitizer during SSR because published article bodies must render before JavaScript.
- The root head owns the single FinancialService business identity; page schemas reference its stable ID rather than appending competing business entities after hydration.
- The rates page uses a dated, source-linked PMMS snapshot module rather than fabricated product quotes/APRs; explicit attribution keeps market averages separate from lender offers.
- Lead phone numbers are validated as US-only by `src/lib/us-phone.ts` in every form, and `send-to-zapier` repeats the same check inline — foreign numbers must be refused even if a form is bypassed; keep both lists in sync.
- Investor forms pass `investorDeal` to UnifiedLeadForm; deal fields are validated by `src/lib/investor-deal.ts` and saved into existing `leads.state`/`leads.notes` plus a `deal_details` object forwarded to Zapier — no schema change needed.
- State DSCR pages are flat routes `/dscr-loans-<state>` rendered by `src/components/StateDscrPage.tsx` with per-state content in the route file; add each to `public/sitemap.xml` and `PAGES_WITH_FORMS` — one template keeps state pages consistent and crawlable.

- Third-party chat (GoHighLevel) loads on first visitor interaction or after 5s idle — keeps tap responsiveness (INP/TBT) low.
- Meta Pixel has one shared head bootstrap in src/lib/meta-pixel.ts, requires explicit Marketing permission and production public URLs, and reports PageView only with automatic configuration disabled; tracking.ts must not send mortgage inquiry events to Meta — protects borrower information and prevents duplicate initialization.

- Displayed images use small web-sized copies (`*-web.webp`) of the originals; originals stay for structured-data/share images — keeps mobile downloads light.

- LeadPost uses the exact production HTTPS host/path allowlist in `src/lib/leadpost.ts`, requires shared explicit advertising consent (including GPC), and runs only in an opaque `sandbox="allow-scripts"` frame with no referrer or parent data; destroy the frame before excluded navigation and on withdrawal, never restart it in the same document — prevents borrower access and third-party SPA carryover. Do not add allow-same-origin or forward parent URL/data to the frame.

- Happier Leads (`src/lib/happierleads.ts`) loads directly (no frame) only in a freshly loaded document on its own reviewed form-free page list, after the shared regional consent rule (`happierLeadsPermission`: saved answer or GPC first, else `canTrack`'s regional default, pending until the region is known) and runtime clean-document guards (no fields/dialogs, lead popup permanently off, no session or contact data in storage); once loaded, every navigation, withdrawal or guard failure is a full document load and vendor storage is cleared without permission — a direct script reads the whole page and origin storage and cannot be unloaded. Never add a page with a form, calculator, chat or modal; LeadPost's sandbox stays as is. The homepage is the one exception and only in its pixel-safe layout: `isPixelSafeHome()` is decided once per fresh document, `usePixelSafeHome` then swaps the hero form, calculator, loan finder and booking calendar for plain `<a href>` links to separate untracked pages (`/get-in-touch`, `/mortgage-calculator`, `/loan-finder`, `/schedule`) and drops the chat; any new homepage section with a field or third-party widget needs the same swap — the form must never share a document with the script.
