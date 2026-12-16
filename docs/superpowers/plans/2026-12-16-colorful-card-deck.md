# Colorful Card Deck Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the home deck into a stack of colored cards on a dark stage, with code-built product mockups as visuals, fitting desktop and phone.

**Architecture:** Each `[data-slide]` gets a card color via CSS custom properties (`--card`, `--card-ink`), set by a `data-card` attribute or, for project slides, from `palette.accent`. Every slide renders a shared two-slot layout (`.slide-text` + `.slide-visual`). Visuals are pure markup + CSS components under `src/components/slides/mockups/`, looked up by project slug; their keyframe loops run only on the active slide in paged mode.

**Tech Stack:** React, Vite, plain CSS (`src/styles/theme.css`), existing GSAP paged deck (`usePagedDeck.ts`, unchanged except the resting peek), Playwright, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-16-colorful-card-deck-design.md`

## Global Constraints

- Stage `#16130F`. Card radius 28px desktop / 22px phone; inset ≈ 32px desktop (≈ 56px top for the masthead) / ≈ 10px phone.
- Card colors: Intro `#F4EDE1`/ink `#231F20`; projects `palette.accent`/cream `#F4EDE1`; Experience `#E3B75A`/ink; Side projects `#231F20`/cream; Writing `#F2C9B8`/ink; Contact `#E2552F`/cream. Adjust shade (not hue) until text passes WCAG AA 4.5:1.
- Previous card peeks behind the active one at rest (scale ≈ .94, dimmed, offset upward).
- Desktop: text left, visual right. Phone: visual on top (≤ ~38% of card height), text below; deck dots horizontal at bottom-center of the card.
- Mockups: `aria-hidden="true"`, no images, CSS keyframes only, 4–6 s calm loops, run only under `.deck[data-deck="paged"] [data-active]` and `prefers-reduced-motion: no-preference`. Mockup text is fixed English.
- Masthead (time + language toggle) and desktop dots sit on the dark stage, cream text, outside the card.
- Detail pages and other routes keep the light theme. No horizontal overflow at 390px. Cards fit 390×844, 1440×900, 1280×720.
- Paging behaviour, transitions, hash/Back, sub-pages unchanged.
- Fallback (no JS / reduced motion): same card look stacked vertically with gaps, native scroll.
- Execution note from the user: write browser tests but run Playwright only at the end of the branch; per task verify with `npx tsc --noEmit`, `npm run build`, `npm test`.

## Review Focus

1. A featured project whose accent is too light for cream text → content test fails (Task 1 `featured accents pass AA against cream`).
2. 1280×720 laptop: tallest card (Experience, Teazzi) still fits without clipping → Task 3 fit test includes a 1280×720 run.
3. Reduced motion: cards render stacked and mockups don't animate → Task 2 test `mockups are still under reduced motion`.
4. Featured project with no registered mockup renders single-column, no empty visual box → Task 2 test `missing mockup renders single column` (unit-level via registry lookup returning `undefined`).
5. Language switch to ID: the Intro badge changes and nothing overflows → Task 2 test `intro badge is translated`.

---

### Task 1: Card stage, colors, chrome and controls

**Files:**
- Modify: `src/styles/theme.css` (deck section rewritten: stage, card, peek, per-card vars, two-slot layout, masthead/dots on stage, pill buttons replacing corner-handle look inside the deck, phone dots at bottom)
- Modify: `src/components/slides/IntroSlide.tsx`, `ProjectSlide.tsx`, `ExperienceSlide.tsx`, `SideProjectsSlide.tsx`, `WritingSlide.tsx`, `ContactSlide.tsx` (add `data-card` and wrap content in `.slide-text` / `.slide-visual`)
- Modify: `src/components/slides/usePagedDeck.ts` (mark the previous section `data-behind` after each transition)
- Test: `tests/content.test.mjs`, `tests/browser/slides.spec.js`

**Interfaces:**
- Produces: `data-card="intro|project|experience|side|writing|contact"` on each `[data-slide]`; project slides set inline `--card: <palette.accent>`. Layout slots: `<div class="slide-text">` and `<div class="slide-visual">` inside `.slide-inner`; a slide without a visual omits `.slide-visual` and gets class `slide-inner--single`. Previous section carries `data-behind`.
- Produces: helper `contrast(hexA: string, hexB: string): number` in `scripts/contrast.mjs` (WCAG relative-luminance ratio).

- [ ] **Step 1: Tests.** `tests/content.test.mjs`: `featured accents pass AA against cream` — for each project with `featured`, `contrast(palette.accent, '#F4EDE1') >= 4.5`; `contrast('#E3B75A','#231F20') >= 4.5`, `contrast('#F2C9B8','#231F20') >= 4.5`, `contrast('#E2552F','#F4EDE1') >= 4.5` (if one fails, adjust that shade in CSS and in this test together). `tests/browser/slides.spec.js` (written, run at branch end): `cards sit on a dark stage` — `getComputedStyle(document.body).backgroundColor` is `rgb(22, 19, 15)` in paged mode; active card has border-radius `28px` on desktop; `previous card peeks` — after one advance, `#intro` has `data-behind` and is visible.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL (`scripts/contrast.mjs` missing).
- [ ] **Step 3: Implement** `contrast` and the CSS/markup above. Card colors as CSS vars per `data-card`; project cards read `--card` from inline style. Chips, links and buttons derive from `--card-ink` (translucent). Pill buttons: border-radius 999px, `--card-ink` border, no corner handles.
- [ ] **Step 4: Verify** `npx tsc --noEmit && npm run build && npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "feat: turn deck slides into colored cards on a dark stage"`

### Task 2: Mockups and slide visuals

**Files:**
- Create: `src/components/slides/mockups/index.ts`, `TeazziMockup.tsx`, `MapTrackMockup.tsx`, `ShopbotMockup.tsx`, `ExpenseMockup.tsx`, `StoquMockup.tsx`, `PhoneFrame.tsx`, `src/styles/mockups.css` (imported where `theme.css` is)
- Modify: `IntroSlide.tsx` (portrait + badge), `ProjectSlide.tsx` (mockup in `.slide-visual`, flow diagram removed from the slide; it stays on the detail page), `SideProjectsSlide.tsx` (mini mockup header per card), `content/site.json` (`introNowBadge` in `copy.en` and `copy.id`)
- Test: `tests/browser/slides.spec.js`, `tests/content.test.mjs`

**Interfaces:**
- Consumes: Task 1 slots and `data-card`.
- Produces: `mockupFor(slug: string): ComponentType | undefined` in `mockups/index.ts`, registry keys `teazzi`, `maptrack`, `shopbot-assistant`, `expense-tracker`, `stoqu-inamawangi`. `PhoneFrame({ children }: { children: ReactNode })`. All mockup roots have `aria-hidden="true"` and class `mockup`.

Mockup content (spec): Teazzi — QR menu, an item gets added, an order chip slides to a "Moka POS" tag. MapTrack — map grid, route line, pins; one pin pulses, a report card slides up. Shopbot — WhatsApp-style chat bubbles appear. Expense — bar chart bars grow. Stoqu — stock list with a count ticking.

- [ ] **Step 1: Tests.** Browser: `every project slide has a decorative mockup` — `#work-teazzi .slide-visual .mockup[aria-hidden="true"]` count 1, same for `#work-maptrack`; `mockups are still under reduced motion` (reduced-motion project) — `getComputedStyle` of any `.mockup *` has `animation-name` `none`; `intro badge is translated` — switch language to ID via the language picker, badge text equals `copy.id.introNowBadge`. Content: `introNowBadge exists in en and id`. Browser: `missing mockup renders single column` — every `.slide-inner--single` contains no `.slide-visual`, and every project slide whose slug is registered has no `.slide-inner--single`.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL (`introNowBadge` missing).
- [ ] **Step 3: Implement** registry, frame, five mockups, Intro portrait (`/assets/images/portrait.webp`, rounded, rotated ~-3°, badge overlapping its corner), wire-ups. Keyframes gated by `@media (prefers-reduced-motion: no-preference) { .deck[data-deck="paged"] [data-active] .mockup … }`.
- [ ] **Step 4: Verify** `npx tsc --noEmit && npm run build && npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "feat: add animated product mockups to deck slides"`

### Task 3: Writing, Contact, Experience, Side projects and phone fit

**Files:**
- Modify: `WritingSlide.tsx` (title + "All articles" left, article cover large and tilted right), `ContactSlide.tsx` (big heading left; big email pill + GitHub/LinkedIn pills right; footer line at card bottom), `ExperienceSlide.tsx` / `SideProjectsSlide.tsx` (restyle on card; Side projects `perPage` 1 on phone), `src/styles/theme.css` (phone rules, desktop title clamp up to ~6rem)
- Test: `tests/browser/slides.spec.js`

- [ ] **Step 1: Tests.** Extend the existing `every section fits the viewport` test to run at 1440×900, 1280×720 and 390×844 (and per sub-page on phone); add `deck dots do not overlap card text on phone` — dots' bounding box does not intersect any `.slide-text` box of the active card; `writing slide uses the card layout` — `#writing .slide-visual` exists.
- [ ] **Step 2: Implement** layouts and phone rules per spec.
- [ ] **Step 3: Verify** `npx tsc --noEmit && npm run build && npm test` — Expected: all pass. Controller then takes screenshots of every slide at 1440×900 and 390×844 for visual review.
- [ ] **Step 4: Commit** `git commit -m "feat: restyle remaining slides and fit cards on phones"`

### Task 4: Run the browser suite (end of branch)

- [ ] **Step 1:** Ensure Playwright browsers are installed (`npx playwright install chromium chromium-headless-shell`, foreground, once).
- [ ] **Step 2:** `npx playwright test --reporter=line` — Expected: all pass on desktop, mobile, reduced-motion. Fix failures one test at a time with `-g`; two-strike rule per test.
- [ ] **Step 3: Commit** fixes `git commit -m "test: fix deck tests after card redesign"` (only if fixes were needed).
