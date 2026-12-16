# Paged slide deck (TikTok-style) — design

Date: 2026-12-16 · Supersedes the scroll behaviour in `2026-12-16-slide-portfolio-redesign-design.md`.

## Intent

The home slide deck currently scrolls like a long page with a gentle snap (`useDeckMotion`). Ashandi wants it to feel like flipping through a deck of paper: one gesture = one slide, like switching videos on TikTok. No sense of "scrolling down a page". The "wow" moment is the transition itself.

## Goals

- Vertical swipe / wheel / trackpad / ↑↓ / PageUp/PageDown / Space moves exactly one section.
- Each change plays a choreographed "paper stack" transition (as in spike B): the outgoing card lifts, shrinks, tilts and darkens back into the pile; the incoming card slides in from below (from above when going back) with a slight swing; its contents stagger in.
- Every section fits one viewport. Where it can't on small screens, the section is split into horizontal sub-pages (swipe ←→, like an Instagram carousel inside the TikTok feed).

## Non-goals

- Changing the detail pages (`/work/<slug>/` etc.) — they keep normal scrolling and the existing click-to-zoom (`useZoomNavigate`).
- Changing slide content or visual style beyond what's needed to fit.

## Anti-goals

- Swipes that get lost or double-fire (fast trackpad momentum skipping two slides, or a swipe ignored with no feedback).
- Content unreachable: every piece of slide content reachable by keyboard, touch, mouse-only and screen readers.
- Janky on a mid-range phone.

## Decision change

The earlier spec listed "no hard scroll-jacking" as an anti-goal. That is **deliberately replaced**: the deck now takes over wheel/touch/keys on the home page. The test "deck turns motion on and scroll stays free" is to be rewritten for the new behaviour, and the "No scroll-jacking: never `preventDefault` on wheel, touch or keydown" rule in `docs/motion-guidelines.md` is updated as part of this work to allow it on the home deck only (builder's call, recorded here).

With `prefers-reduced-motion: reduce` or JS off, the deck falls back to plain native vertical scrolling with all sections (and all sub-pages) stacked and readable — no takeover.

## Approaches considered

1. **Native CSS scroll-snap (`y mandatory`, `scroll-snap-stop: always`) + scroll-linked effects (spike A).** Follows the finger, lightest, most accessible; transitions limited to scroll-scrubbed effects.
2. **JS-controlled paging with GSAP Observer + timeline transitions (spike B).** Full choreography; small delay between gesture and motion; needs input debouncing. **← chosen by Ashandi after trying both spikes.**
3. (Dropped) Horizontal deck — Ashandi wanted TikTok-style vertical.

## Behaviour

**Sections (vertical):** Intro → featured projects (Teazzi, MapTrack) → Experience → Side projects → Writing → Contact (current `SlideDeck` order).

- One gesture = one section. While a transition runs, further input is ignored; after it ends, input is accepted again (spike B behaviour). Wheel/trackpad momentum must not trigger a second change from the same flick.
- At the first/last section, further input does nothing (no wrap).
- Vertical swipe always moves sections, even when on sub-page 2/3.
- Vertical dot indicator on the right showing the current section (as in the spike).

**Reference implementation:** spike B lives at `spikes/b.html` (gitignored, local only, throwaway). Its transition timeline, input lock and `Observer` settings are the reference for the feel; port and harden them rather than reinvent. Key settings: `Observer.create({ type: 'wheel,touch,pointer', wheelSpeed: -1, tolerance: 12, preventDefault: true })`, a `busy` flag released on timeline complete; timeline = outgoing card `scale .78, rotateX ±18°, rotateZ ∓4°, y ∓60, brightness .35` over 0.7 s `power3.inOut`; incoming card from `yPercent ±120, rotateZ ±6°, scale .95` over 0.75 s `power4.out` starting at 0.1 s; card children stagger in (`y 30→0`, opacity, 0.08 s stagger) from 0.45 s.

**Sub-pages (horizontal):**

- Only when a section doesn't fit the viewport after fitting the layout (smaller type, spacing, images). Expected candidates on phone: Experience (e.g. split per company/group) and Side projects. On desktop these remain a single card.
- Navigated by horizontal swipe, horizontal trackpad, ←/→ keys, and small ← → buttons on the card (for mouse-wheel users). Horizontal dots under the card show position (e.g. 2/3).
- Sub-page transition: a lighter horizontal slide of the card content; it must not reuse the full vertical paper-stack animation.
- When re-entering a section, start at sub-page 1.

**Other:**

- Focus moves to the new section's heading after a transition, and the change is announced to screen readers; inactive sections are hidden from the accessibility tree and tab order.
- Interactive elements inside slides (links, buttons, the Writing book shelf + `BookDialog`) keep working; gestures inside an open dialog don't page the deck.
- Clicking a project still zooms into its detail page; coming Back from a detail page returns to the same section (the existing `/#work-<slug>` hash maps to a section index on load; sub-page is not restored — project sections have no sub-pages anyway). Builder's call, recorded here.

## Constraints

- Existing stack: React + TanStack Router + Vite, GSAP 3 (`gsap`, `@gsap/react`), loaded lazily on the client as today. Use GSAP Observer (verify current API via docs).
- Motion must follow `docs/motion-guidelines.md`; transition length around spike B's (~0.75 s).
- Phone layout target: 390×844 with no horizontal page overflow (existing tests).

## Left to the builder

- Exact split of Experience / Side projects into sub-pages, and the fit rules/breakpoints.
- Whether the current section is reflected in the URL hash.
- Exact easing, durations and per-section accent of the transition, within the paper-stack concept.
- How `useDeckMotion` is restructured or replaced.
