# MapTrack detail page: longer stories with before/after illustrations

## Intent
On `/work/maptrack`, each story says in one or two lines what Ashandi built. HR readers don't see why it mattered. Each feature story should explain the problem, what was built and the impact, with an illustration under it so a non-technical reader gets it at a glance.

## Goals
- Rewrite the `long` paragraphs of all 7 MapTrack stories (en and id) as three short paragraphs: the problem, what I built (plain words first, a little tech after), and the impact.
- Impact is qualitative only. No invented numbers. Impacts as Ashandi described them:
  - bulk actions save time vs editing one by one;
  - offline-first lets field crews keep tracking data with no signal;
  - SSO (Entra ID) lets clients manage staff accounts in their own identity provider: no separate passwords, leavers lose access when IT disables them, and the client's sign-in rules such as MFA apply.
- Add a **before vs after** illustration (style C, picked in the visual companion) under each feature story: reports, offline, map, audit, collab (bulk actions plus comments), and SSO. The "joining" story gets none.

## Non-goals
- The slide story popups, the "What I built" list, the CV and other projects stay unchanged.
- No new interactivity or animation is required.

## Anti-goals
- Anything that resembles real MapTrack screens or data. Use generic grey wireframe blocks in the MapTrack palette (`#111827`, `#E07A3F`, `#3B82F6`).
- Invented facts or metrics.

## Approaches
1. One data-driven before/after component, with panels described in `site.json`. This keeps the look uniform and the captions localized, but limits the sketches to preset kinds.
2. **Six hand-built React components, one per feature (picked by Ashandi).** Each sketch fits its feature exactly. The cost is more code, and the captions live in code. That is acceptable because the detail page renders English only.
3. Static SVGs: no localization, no palette, hard to edit.

## Design
- New `src/components/slides/illustrations/` with one component per story (`ReportsIllustration`, `OfflineIllustration`, `MapIllustration`, `AuditIllustration`, `CollabIllustration`, `SsoIllustration`) and a shared `BeforeAfter` frame. The frame renders a "BEFORE" panel and an "AFTER" panel side by side, stacked on narrow screens, each with a one-line caption.
- `Story` gains `illustration?: string`. `StorySections` renders the matching component after the paragraphs. The illustration replaces the flow preview for the `map` story; `visual` stays in place for the slide popup.
- Illustrations are decorative (`aria-hidden`), because the paragraphs carry the meaning. There is no text inside the wireframes beyond the short labels and captions.
- Styles go in `mockups.css` under a neutral `.ba-*` prefix, with colours from the project palette variables.

## Left to the builder
The exact sketch contents per feature, within the anti-goals. Paragraph wording follows the bulk-action example agreed in chat.
