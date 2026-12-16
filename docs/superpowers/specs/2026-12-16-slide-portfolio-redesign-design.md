# Slide portfolio redesign — design

Date: 2026-12-16 · Branch: `feat/personal-website-revamp`

## Intent

The current homepage was copied from a designer friend: clean, monochrome, plain. Ashandi wants a site that feels like his own, looks modern, and makes recruiters and other visitors want to keep going. Recruiters scan for 10–30 seconds, so the site must show *what he built* fast, then reward curiosity with depth.

Inspiration: rauno.me — reads like a presentation. Scrolling moves from one "slide" to the next; clicking a slide zooms into its detail.

## Goals

- Homepage as a sequence of full-viewport slides: Intro → Teazzi → MapTrack → Experience → Side projects → Writing → Contact.
- Clicking a project slide transitions (zoom/expand from the slide) into a project detail page with its own URL (`/work/<slug>`), prerendered like the rest of the site.
- Visual direction **B — warm light**: cream background (~`#FAF6EF`), near-black text (`#231F20`); each project slide/detail carries its own brand palette as accent (diagram blocks, stack chips, kicker text).
- Illustrations are stylized flow diagrams of how each product works (no product screenshots — client work).
- Rich, Keynote-like motion is the point of this redesign (chosen over a lighter CSS-only approach).

## Non-goals

- No product screenshots of Teazzi or MapTrack.
- No CMS; content stays in `content/site.json` (schema in `content/schema.json`).
- Not rewriting the CV output in `output/`.

## Anti-goals (failure even if it "works")

- Scroll that traps the visitor: no hard scroll-jacking. Scrolling must stay free on trackpad, mouse wheel, touch and keyboard; slides may *settle* but never fight the user.
- Slow or janky on a mid-range phone.
- Content hidden behind animation: with JS off or `prefers-reduced-motion`, every slide and detail is fully readable and navigable.
- Overclaiming: copy must not say anything the products don't actually do.

## Constraints

- Stack stays TanStack Start with static prerender (deploy via `.github/workflows/pages.yml`).
- Existing quality gates (`scripts/check.mjs`, `scripts/validate.mjs`, Playwright) must keep passing; validation schema extended for new fields.
- Keep existing i18n (`src/lib/i18n.ts`, `copy.en` etc.).
- Teazzi palette from its design tokens: navy `#203D96` (→ `#1C1E22`), gold `#C78E39` / gradient `#D3AF77`→`#B5905E`, bronze `#967C65`, green `#79B64C`, red `#D71635`, black `#231F20`.

## Approaches considered

1. **Restyle existing + CSS scroll-snap + View Transitions for detail** — lowest risk, lightest; transitions less dramatic.
2. **Rebuild with an animation library** — full control over slide and zoom transitions, Keynote feel; heavier, more work, mobile perf needs care. **← chosen by Ashandi.**
3. **Detail as in-page panel (like the current book dialog)** — fastest; no per-project URL, worse for sharing/SEO.

Builder's call within approach 2: **GSAP (ScrollTrigger for slide progress, Flip for the slide→detail zoom)**, chosen for scroll-timeline control. Verify current API/licensing via docs before use. Load it only on the client and lazy where possible.

## Content

### Teazzi (`/work/teazzi`) — Zero One, Fullstack engineer, Jun 2026 — present

- One-liner: QR / mobile ordering for Teazzi outlets; orders go straight into the outlet's existing Moka POS.
- Problem: customers order and pay from their phone without the outlet changing its cashier system.
- Built:
  - **Customer app** (React 19, TanStack Router, PWA): WhatsApp OTP login, outlet selection, menu with customisation, vouchers, QR payment, live order tracking, history and refund detail.
  - **Backoffice**: orders (outlet filter, detail, manual refund), customers, vouchers, loyalty tiers with voucher rewards, promo banners, menu categories, outlets.
  - **Go API**: paid orders pushed to Moka via queues with retry; Moka callbacks (accept / complete / reject) update status; WhatsApp notifications; scheduled Moka outlet/menu sync.
- Wording rule: say **"QRIS checkout"** — do **not** claim BCA is live (payments still go through a sandbox).
- Diagram: Customer (QR) → Go API → Moka POS, with WhatsApp notification branch.
- Stack: Go · Echo · Postgres · Redis · RabbitMQ · React 19 · TanStack · Tailwind · AWS.

### MapTrack and side projects

- Detail content from existing `experience` / `projects` entries in `site.json` (summary, highlights, stack, period). Ashandi may enrich later with: problem, an interesting technical decision, outcome.
- Detail page template is the same for all projects so enrichment needs no design change.

### Data model

Each project slide/detail needs: `slug`, palette (bg-accent, ink, 2–4 diagram colors), one-liner, problem, built-groups (title + bullets), diagram definition, stack. Add to `site.json` + schema.

## Calls made after review (Claude's calls, open to correction)

- **Side projects**: one slide holding three cards (Shopbot Assistant, Expense Tracker, Stoqu Inamawangi); each card opens its own `/work/<slug>` detail. Reshape the existing `src/routes/work/$slug.tsx`.
- **i18n**: new fields are written in English first; id/zh fall back to English when missing (schema allows partial translations).
- **Diagrams** are optional in the template. Only draw a flow backed by the repo or CV facts; Teazzi's is confirmed, the others are omitted until Ashandi supplies or confirms one.
- **All routes** (`/writing`, credits, 404) move to the new look, so there is one visual system.

## Decided by Ashandi

- **Dark mode is removed.** Light theme only: drop the theme script/toggle in `__root.tsx` (`ds.theme`), its Customizer controls and related tests. No dark palettes needed.
- **Experience timeline slide** after MapTrack: compact timeline of all `experience` entries (Zero One, MapTrack, Happy5 engineer + intern, freelance) with role, period and stack; links out to CV/LinkedIn. Slide order becomes Intro → Teazzi → MapTrack → Experience → Side projects → Writing → Contact.

## Left to the builder

- Exact slide layout, typography scale, motion curves and durations (follow `docs/motion-guidelines.md`).
- Palettes for MapTrack and side projects (from their brands if any; otherwise one pleasant accent each, distinct from Teazzi).
- How diagrams are authored (inline SVG components vs data-driven).
- Which current components (`Hero`, `Sections`, `Writing`, `Customizer`) are reused, reshaped or removed.
- Mobile behaviour of the slide sequence.
