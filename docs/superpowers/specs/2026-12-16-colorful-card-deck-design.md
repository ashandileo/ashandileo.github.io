# Colorful card deck — visual redesign

Date: 2026-12-16 · Builds on `2026-12-16-paged-deck-design.md` (paging behaviour unchanged).

## Intent

Ashandi finds the current home deck boring and messy on both desktop and phone. They want it to feel like rauno.me, but more colorful and with visuals. Chosen direction (from three mockups): **A — a stack of colored cards on a dark stage**, with code-built product mockups as the visuals.

Problems found in the current deck (screenshots at 1440×900 and 390×844):
- Desktop: content hugs the left ~40%, so the right half is empty (Intro, MapTrack, Contact).
- Every slide is the same flat cream with no card edge, so the paper-stack transition is barely visible.
- Project slides have no visual (MapTrack is text only; Teazzi has a small diagram).
- Writing still uses the old site's section style: small heading top-left, one card, mostly empty.
- Contact buttons and text links show corner-handle boxes that look like editor artifacts.
- Phone: Teazzi diagram and MapTrack text are clipped on the right; the dot nav overlaps text; Contact and Writing feel cramped.

## Goals

- Each slide is a rounded card on a dark stage (`#16130F`) in its own color. The previous card stays visible behind it (scaled and dimmed), so the paper-stack transition reads clearly.
- Desktop: two columns, text left and visual right. No empty half.
- Phone: the card is nearly full width, with the visual on top (shorter) and the text below. Everything fits one screen, nothing clipped, and the dot nav doesn't overlap content.
- Every project slide and the Intro gets a visual. Product visuals are code-built HTML/CSS mockups in a phone or laptop frame, with a small looping CSS animation that runs only while the slide is active.

## Non-goals

- Paging behaviour, transitions, sub-pages, hash/Back handling — unchanged.
- Content and copy, translations, data model. Detail pages (`/work/<slug>/`) and other routes keep the current light theme.
- Real product screenshots. They can replace a mockup per project later; the mockup component is the swap point.

## Anti-goals

- Text that fails WCAG AA contrast on its card color.
- Mockups that look like real screenshots of client systems (stylized, simplified UI, no real customer data).
- Heavier runtime: no new JS animation library and no images for mockups. CSS only; motion stops under `prefers-reduced-motion`.

## Approaches considered

1. **Restyle the existing slides (chosen).** Keep the slide components, data, i18n, zoom and paged deck. Rewrite the deck CSS into a card system and add one mockup component per product. CSS keyframe animation keyed off `[data-active]`.
2. Rebuild the deck from scratch or adopt a new CSS framework. Throws away the paged deck and tests for no visual gain.
3. GSAP-driven mockup animation. Heavier than needed; GSAP stays for the card transition only.

## Design

**Stage and cards (paged mode):** dark stage `#16130F`. Each `[data-slide]` renders a card inset from the viewport (desktop ≈ 32px, phone ≈ 10px), border-radius 28px (phone 22px), with a soft shadow. The previous card peeks behind the active one (scale ≈ .94, dimmed, offset upward) at rest, not only during transitions. Fallback mode (no JS / reduced motion) uses the same card look stacked vertically with gaps, scrolling natively.

**Card colors** (builder's call; each pair must pass AA, adjust the shade, not the hue):

| Slide | Card | Text |
|---|---|---|
| Intro | cream `#F4EDE1` | ink `#231F20` |
| Teazzi | its `palette.accent` `#203D96` | cream |
| MapTrack | its `palette.accent` `#1F6F6B` | cream |
| Experience | mustard `#E3B75A` | ink |
| Side projects | ink `#231F20` (the three cards inside use each project's accent) | cream |
| Writing | blush `#F2C9B8` | ink |
| Contact | vermilion `#E2552F` | cream |

Project cards take their color from `project.palette.accent`, so new featured projects work without CSS changes. Chips, links and buttons use colors derived from the card (translucent cream or ink), not the old global blue.

**Visual per slide:**
- Intro: the existing `portrait.webp` in a rounded frame, slightly rotated, with a small "now at Zero One" badge.
- Teazzi: phone mockup of a QR menu. Animation: an item is added, then an order chip slides out to a small "Moka POS" tag. The existing flow diagram moves to the detail page only.
- MapTrack: phone mockup with a map grid, route line and asset pins. Animation: a pin pulses and a report card slides up.
- Side projects: three mini cards, each with a tiny mockup header: Shopbot (WhatsApp chat bubbles), Expense Tracker (bar chart), Stoqu (stock list with a moving count).
- Experience: keeps the list + detail panel (desktop) and sub-pages (phone), restyled on the card.
- Writing: the article cover large on the right, tilted like a paper; title and "All articles" on the left.
- Contact: large heading left; right side a big email button and the GitHub/LinkedIn links as pill buttons. The footer line (© / Credits) sits on the card bottom.

**Typography and controls:** keep the current fonts. Slide titles get larger on desktop (clamp up to ~6rem). Replace the corner-handle button style with pill buttons. Text links get underlines.

**Phone layout:** visual on top (max ~38% of card height), text below; the dot nav moves to the bottom-center of the card, horizontal. Sub-page dots on Experience and Side projects sit above it without overlapping.

## Calls settled after the builder check (marked as builder's calls)

- **Chrome on the stage:** the masthead (Jakarta time + language toggle) sits on the dark stage above the cards in cream text; the desktop card top inset leaves room for it (~56px). The desktop dot nav sits on the stage to the right of the card, outside it.
- **New strings:** the Intro "now at Zero One" badge goes through i18n with EN and ID copy. Text inside mockups (chat bubbles, menu items, "Moka POS") is fixed English decoration, `aria-hidden`.
- **Featured project without a mockup:** single-column layout with a larger title; mockups are looked up by slug in a registry, and a missing entry means no visual.
- **Accent contrast:** project cards always use cream text; a content test asserts each featured project's `palette.accent` reaches AA (4.5:1) against cream, so a too-light accent fails CI instead of shipping.
- **Side projects on phone:** one mini card per sub-page (`perPage` 1), mockup header kept but shorter.

## Constraints

- Existing stack and rules: React, Vite, GSAP via dynamic import only, `docs/motion-guidelines.md`.
- Mockups: one component per product under `src/components/slides/mockups/`, pure markup + CSS, `aria-hidden="true"` (decorative; the slide text carries the meaning). Animations only under `.deck[data-deck="paged"] [data-active]` and `prefers-reduced-motion: no-preference`.
- No horizontal overflow at 390px; every card fits 390×844 and 1440×900 (and down to 1280×720 on desktop).
- Detail pages and other routes keep the light theme (existing test "other pages use the light theme").

## Left to the builder

- Exact shades (within the hues above) to pass AA, shadows, radii, spacing.
- Mockup details and animation timing (keep loops calm, ~4–6 s).
- How the resting "peek" of the previous card is implemented (CSS on the slide before the active one vs. GSAP set after each transition).
