# Portfolio Feedback Round Implementation Plan

**Goal:** Restore the old intro, give Skills real illustrations, make the Zero One slide an interactive Teazzi demo (phone ↔ browser), and make every way back from a detail page return to its slide.

**Architecture:** Slide components and plain CSS only; deck mechanics (`usePagedDeck`, zoom, i18n) stay as they are. The Teazzi demo is a new mockup used on the slide; the existing static `TeazziMockup` stays for the story popup and detail page, so those do not change.

**Spec:** `docs/superpowers/specs/2026-12-17-portfolio-feedback-round-design.md`

## Constraints

- Localized values are `[en, id, zh]`; mockup screens stay English, like MapTrack's.
- Say "QRIS"; never claim live BCA payments. Draw only what the Teazzi apps do (no discounts in vouchers, no delivery, no dashboard charts). Outlets, people and drinks in the mockup are invented.
- Phone layout (390×660) fits; project mockups stay hidden on phones.
- Motion (frame morph, screen entrance) is off under reduced motion.
- Commits: one line, no trailers. Two mobile tests (`experience splits into pages`, `pager buttons and reset`) fail before this work and are out of scope.

## Findings

- **Back bug:** reproduced over slides × link/story × browser Back/header/footer, with motion on and off. Browser Back and the footer link already return to the slide. The header link "← Ashandi Leonadi" is hard-coded to `/` in `ArticleShell.tsx`, so it always opens the first slide.
- At 701–900px wide the project mockup tile collapses to 12px. The Teazzi demo needs its own minimum height there.

### Task 1: Back navigation

Files: `src/components/ArticleShell.tsx`, `src/routes/writing/*`, `src/routes/credits.tsx`, `tests/browser/slides.spec.js`

- [x] Failing test: reach a slide by paging, open its detail, return by header link, footer link and browser Back; the same slide is active. Covers both featured projects and a side project.
- [x] One `backHref` used by header and footer. Work pages: `/#work-<slug>`; writing: `/#writing`; credits: `/#contact`.
- [x] Commit `fix: return to the same slide from the detail page header link`.

### Task 2: Intro

Files: `IntroSlide.tsx`, `theme.css`, `mockups.css`, `content/site.json`, `content/schema.json`, `scripts/validate.mjs`, tests, `docs/placeholder-content.md`

- [x] Tests: portrait, three paragraphs, both CTAs and one flags element with its label; no About popup.
- [x] Restore the markup from `eaf1a3a`; add the flags as a second small badge on the portrait.
- [x] Remove what nothing uses any more: `introPitch`, `aboutMe`, the first two `stats`, intro bento CSS.
- [x] Commit `feat: restore the portrait intro with client country flags`.

### Task 3: Skills illustrations

Files: new `SkillArt.tsx`, `SkillsSlide.tsx`, `theme.css`, content/schema/validator (drop `skills[].icon`), tests

- [x] Tests: each tile has one decorative `svg`, no emoji in the slide, tiles fill the card on desktop.
- [x] Four SVGs: backend (API → queue → database/POS), frontend (browser with layout), mobile (phone syncing after offline), product (sketch → release path).
- [x] Commit `feat: illustrate the skills tiles`.

### Task 4: Teazzi demo

Files: new `mockups/TeazziDemo.tsx`, `mockups/teazzi/CustomerScreens.tsx`, `mockups/teazzi/AdminScreens.tsx`, `src/styles/teazzi.css`; `mockups/index.ts`, `ProjectSlide.tsx`, `__root.tsx`, tests

- `slideMockupFor(slug)` returns the demo for `teazzi`, otherwise `mockupFor(slug)`.
- One frame element, `data-device="phone|browser"`, animates width, height and radius. Sizes come from the tile (container units), so it fits any height.
- Customer app: `login`, `outlet`, `menu`, `payment`, `tracking`, `profile`; the screens lead into each other.
- Back office: `orders` (search/status filter), `customers` (search), `vouchers`, `banners`, `outlets` (switches with confirm), `loyalty` (four fixed tiers).
- [x] Tests: every menu item shows its screen in the right frame and stays on the slide; the ordering flow works; a switch asks before changing; only View detail leaves; nothing leaves the tile at 1440×900, 1280×720, 1000×800 and 800×900.
- [x] Commit `feat: make the Zero One slide an interactive Teazzi demo`.

### Task 5: Verify

- [x] `npm run check`, `npm test`, full Playwright against `vite preview`, screenshots of intro, skills and Teazzi at desktop, tablet and 390×660.
