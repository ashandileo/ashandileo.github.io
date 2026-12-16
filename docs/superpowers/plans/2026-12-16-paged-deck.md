# Paged Slide Deck Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the home slide deck into a TikTok-style paged deck: one gesture = one section with a "paper stack" transition, plus horizontal sub-pages for sections that don't fit a phone screen.

**Architecture:** A new hook `usePagedDeck` replaces `useDeckMotion`. It lazily loads GSAP + Observer, stacks the `[data-slide]` sections in a fixed stage, owns the active index, plays the transition timeline, and dispatches `deckpage` / `deckenter` DOM events to the active section. A `SlidePages` component owns horizontal sub-page state for Experience and Side projects. Without JS or with reduced motion, nothing is attached and the current native-scroll layout remains.

**Tech Stack:** React, TanStack Router, Vite, GSAP 3 (`gsap`, `gsap/Observer`, `@gsap/react`), Playwright (`npm run test:browser`; projects `desktop`, `mobile` = iPhone 13 390×844, `reduced-motion`).

**Spec:** `docs/superpowers/specs/2026-12-16-paged-deck-design.md`

## Global Constraints

- Paged mode only when JS runs and `(prefers-reduced-motion: no-preference)`; otherwise current native scroll, all sections and sub-pages stacked and readable.
- GSAP imported only via dynamic `import()` inside client effects (existing rule in `docs/motion-guidelines.md`).
- Transition values (from spike B, `spikes/b.html`): outgoing card `scale .78, rotateX dir*18, rotateZ dir*-4, y dir*-60, filter brightness(.35)`, 0.7 s `power3.inOut`; incoming card from `yPercent dir*120, rotateZ dir*6, scale .95` to rest, 0.75 s `power4.out`, starting at 0.1 s; incoming card's direct children from `y 30, opacity 0`, stagger 0.08, 0.45 s `power2.out`, starting at 0.45 s. `dir` = +1 forward, −1 back. "Card" = the section's `.slide-inner, .project-card`.
- Observer: `type: 'wheel,touch,pointer'`, `wheelSpeed: -1`, `tolerance: 12`, `preventDefault: true`, `lockAxis: true`. Input ignored while a transition runs.
- No wrap at first/last section. Vertical input always changes section, even on sub-page 2+.
- Phone: no horizontal page overflow at 390 px (existing tests).

## Review Focus

1. Trackpad momentum burst: a single long flick (many wheel events over ~1 s) must move exactly one section. → Task 1 test `wheel burst moves one section`.
2. Book dialog open on the Writing slide: wheel/touch/keys inside it must not page the deck. → Task 1 test `open dialog blocks paging`.
3. Back from a detail page (and loading `/#work-<slug>` directly, including side-project card ids) lands on the containing section, not section 0. → Task 1 test `hash opens containing section`.
4. Keyboard users: Tab never reaches links in inactive sections; focus lands on the new section's heading. → Task 1 test `inactive sections are inert`.
5. Window resize/rotate between phone and desktop widths while on sub-page 2: no blank card, pager resets cleanly. → Task 2 test `resize resets pager`.

---

### Task 1: Paged deck core

**Files:**
- Create: `src/components/slides/usePagedDeck.ts`
- Delete: `src/components/slides/useDeckMotion.ts`
- Modify: `src/components/slides/SlideDeck.tsx` (use the new hook; render the dot nav `<nav className="deck-dots" aria-hidden="true">` and a live region `<p className="visually-hidden" aria-live="polite" data-deck-announce>`)
- Modify: `src/styles/theme.css` (rules under `.deck[data-deck="paged"]`)
- Modify: `docs/motion-guidelines.md:265` (replace the no-scroll-jacking rule)
- Test: `tests/browser/slides.spec.js`

**Interfaces:**
- Produces: `usePagedDeck(deck: RefObject<HTMLElement | null>): void`.
- Produces DOM contract used by Task 2: when paged, `main.deck` has `data-deck="paged"`; active section has `data-active`; inactive sections have `inert` and `aria-hidden="true"`. On a horizontal gesture/←→ key the hook dispatches `new CustomEvent('deckpage', { detail: { delta: 1 | -1 } })` on the active section; when a section becomes active it dispatches `new CustomEvent('deckenter')` on it.
- Produces: `window` keeps no scroll in paged mode (`html` overflow hidden via the `:has(.deck[data-deck="paged"])` rule).

- [ ] **Step 1: Rewrite/add tests in `tests/browser/slides.spec.js`** (skip all on `reduced-motion` project except the fallback test). Helper `active = page => page.locator('[data-slide][data-active]')`.
  - Replace `deck turns motion on and scroll stays free` with `deck pages on wheel`: after load, `[data-deck="paged"]` count 1, active id `intro`; `page.mouse.wheel(0, 200)` → active id becomes the second section's id (read from DOM); `scrollY` stays 0.
  - `wheel burst moves one section`: 20× `mouse.wheel(0, 120)` 40 ms apart → after 1.5 s, active is section index 1.
  - Replace `keyboard moves through slides`: PageDown/ArrowDown/Space each advance one (wait 900 ms between); ArrowUp goes back; ArrowUp on `intro` stays `intro`; End-of-deck: pressing PageDown past `contact` stays `contact`.
  - `inactive sections are inert`: every non-active `[data-slide]` has attribute `inert`; after one advance, `document.activeElement` is the new section's `.slide-title`.
  - `hash opens containing section`: `goto('/#work-teazzi')` → active id `work-teazzi`; `goto('/#work-<first side project slug>')` → active id `side-projects`.
  - `open dialog blocks paging`: go to `/#writing`, open a book (existing book button selector in `portfolio.spec.js`), wheel 200 → active still `writing`.
  - `back from detail returns to section`: from `/#work-teazzi` click `[data-zoom-source="teazzi"]`, wait for `/work/teazzi/`, `goBack()` → active `work-teazzi`.
  - Update existing zoom tests that call `scrollIntoViewIfNeeded()` on `[data-zoom-source="teazzi"]` to `goto('/#work-teazzi')` instead.
  - Keep `reduced motion disables deck motion`, changed to assert `[data-deck="paged"]` count 0 and that `scrollTo(0, document.body.scrollHeight)` brings `#contact` into view.
- [ ] **Step 2: Run** `npx playwright test tests/browser/slides.spec.js` — Expected: new tests FAIL (no `data-deck`).
- [ ] **Step 3: Implement `usePagedDeck`.** Same lazy-load/fail/revert structure as the old hook (on any failure remove `data-deck`, `inert`, `aria-hidden` and inline styles so native scroll returns). Gate with `gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', …)`. Start index from `location.hash` → `document.getElementById(id)?.closest('[data-slide]')`, also on `hashchange`. `go(n)`: clamp, ignore if busy, set inert/aria-hidden/`data-active`, play the Global-Constraints timeline, on complete clear the outgoing card's props, focus the new `.slide-title` (`tabindex="-1"`, `preventScroll`), write its `aria-labelledby` text into `[data-deck-announce]`, dispatch `deckenter`, update `history.replaceState` hash to the section id (so Back restores it). Observer `onUp` → `go(i+1)`, `onDown` → `go(i-1)`, `onLeft/onRight` → `deckpage` with delta `+1/-1`. Keydown: ArrowDown/PageDown/Space next, ArrowUp/PageUp prev, ArrowLeft/Right `deckpage`; ignore keys when target is an input/textarea/contenteditable. Ignore all input while `document.querySelector('dialog[open]')`. Use Observer's `onStop`-free design: the busy lock plus a 250 ms cooldown after complete absorbs momentum.
- [ ] **Step 4: CSS.** Under `.deck[data-deck="paged"]`: fixed `inset: 0` stage, `perspective: 1400px`, sections `position: absolute; inset: 0; min-height: 0`, non-active `visibility: hidden` (GSAP sets visible during transition), no `border-top`, no scroll-snap; `html:has(.deck[data-deck="paged"]) { overflow: hidden; overscroll-behavior: none }`. `.deck-dots` fixed right, vertical, active dot elongated (spike B `common.css`), hidden when not paged.
- [ ] **Step 5: Run tests** `npx playwright test` — Expected: all PASS on all three projects.
- [ ] **Step 6: Update `docs/motion-guidelines.md:265`** to: "The home deck pages: it may `preventDefault` wheel, touch and paging keys while paged mode is on, and only there. Paged mode never runs under reduced motion or without JS. Detail pages never take over scrolling."
- [ ] **Step 7: Commit** `git commit -m "feat: page the slide deck one section per gesture"`

### Task 2: Horizontal sub-pages

**Files:**
- Create: `src/components/slides/SlidePages.tsx`
- Modify: `src/components/slides/ExperienceSlide.tsx`, `src/components/slides/SideProjectsSlide.tsx`, `src/styles/theme.css`
- Test: `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: Task 1 DOM contract (`deckpage`, `deckenter`, `data-deck="paged"`).
- Produces: `SlidePages<T>({ items: T[], perPage: number, label: string, render: (item: T, index: number) => ReactNode, listClassName: string }): JSX.Element`.

Decision (builder's call per spec): paging applies only when paged mode is on **and** `(max-width: 700px)`. Experience: `perPage` 2 timeline items; Side projects: `perPage` 2 cards. Otherwise it renders one plain list exactly as today (same `ol.timeline` / `ul.side-grid` markup), so desktop and fallback are unchanged.

- [ ] **Step 1: Tests (mobile project only).**
  - `experience splits into pages`: `goto('/#experience')`; `[data-pages-dots] button` count = `ceil(experience.length / 2)`; `[aria-current="true"]` dot is first. Swipe left (`page.mouse` drag 390→50 px horizontally at mid-height) → second dot current; active section still `experience`.
  - `pager buttons and reset`: click `[data-pages-next]` → page 2; swipe up (vertical drag) → active `side-projects`; swipe down back → experience shows page 1.
  - `vertical swipe from page 2 changes section`: on page 2, vertical drag → active `side-projects`.
  - `resize resets pager`: on page 2 at 390 px, `setViewportSize({ width: 1280, height: 800 })` → no `[data-pages-dots]`, all timeline items visible; back to 390 → page 1.
  - Desktop project: `[data-pages-dots]` count 0 on `/#experience`.
  - Reduced-motion project at 390 px: no dots, all items in DOM and visible.
- [ ] **Step 2: Run** `npx playwright test -g "pages|pager"` — Expected: FAIL.
- [ ] **Step 3: Implement `SlidePages`.** Active when `matchMedia('(max-width: 700px)')` matches and the closest `.deck` has `data-deck="paged"` (observe the attribute with a `MutationObserver`). State `page`, reset to 0 on `deckenter` and on media change. Listen for `deckpage` on the closest `[data-slide]`, clamp. Render each page as a list chunk in a flex track translated by `-page*100%` (CSS transition 0.35 s, the "lighter" sub-page motion); off-screen chunks `inert`. Dots: `<div data-pages-dots role="group" aria-label={label}>` of buttons with `aria-current`; `data-pages-prev`/`data-pages-next` buttons.
- [ ] **Step 4: Use it** in `ExperienceSlide` (`site.experience`) and `SideProjectsSlide` (`sideProjects`), keeping each item's existing markup inside `render`.
- [ ] **Step 5: Run** `npx playwright test` — Expected: all PASS.
- [ ] **Step 6: Commit** `git commit -m "feat: split tall slides into horizontal pages on phones"`

### Task 3: Every section fits one phone screen

**Files:**
- Modify: `src/styles/theme.css` (phone rules under `.deck[data-deck="paged"]` and `max-width: 700px`)
- Test: `tests/browser/slides.spec.js`

- [ ] **Step 1: Test `every section fits the viewport`** (mobile and desktop projects): for each `[data-slide]` id, `goto('/#'+id)`, wait 900 ms, assert active card (`.slide-inner, .project-card`) `getBoundingClientRect()` has `top >= 0` and `bottom <= innerHeight`, and the card's `scrollHeight <= clientHeight + 1`. For sections with pager, repeat per page.
- [ ] **Step 2: Run** — Expected: FAIL on whichever sections overflow.
- [ ] **Step 3: Fit** with paged-phone-only CSS (type scale, spacing, image height `clamp`, chip wrapping). Do not hide content; if a non-paged section still can't fit, raise it in review rather than cutting copy.
- [ ] **Step 4: Run** `npx playwright test && npm test && npm run build` — Expected: all PASS, build succeeds.
- [ ] **Step 5: Commit** `git commit -m "fix: fit every deck section on a phone screen"`
