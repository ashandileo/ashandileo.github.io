# MapTrack Story Illustrations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Longer problem/built/impact copy for the MapTrack stories on `/work/maptrack/`, each feature story followed by a hand-built before/after illustration.

**Architecture:** `Story` gains `illustration?: string`. A registry in `src/components/slides/illustrations/index.ts` maps ids to six React components built on a shared `BeforeAfter` frame. `StorySections` renders the matching component after the story's paragraphs. Copy lives in `content/site.json`.

**Tech Stack:** React 19, TanStack Start (static build), plain CSS, `node --test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-18-maptrack-story-illustrations-design.md`

## Global Constraints
- Do not replicate real MapTrack screens or data. Use grey wireframe blocks with the project palette vars (`--accent` `#111827`, `--accent2` `#E07A3F`, `--accent3` `#3B82F6`).
- Do not invent numbers or facts. Impact is qualitative and comes from the spec's list.
- Labels inside illustrations are English only. Short labels are allowed: "BEFORE", "AFTER" and a one-line caption per panel.
- Leave the slide popups, the `built` list, the CV and other projects unchanged.
- Commit messages are a single line, with no ticket IDs and no Co-Authored-By trailer.

## Review Focus
- **Narrow viewport (≤600px):** the panels stack vertically and nothing overflows horizontally. A test covers this in Task 2.
- **Hash links (`/work/maptrack/#sso`):** they still land on the section, because the illustrations add height but not new ids. The existing browser test covers this; run it in Task 2.
- **An unknown `illustration` id in the data:** it renders nothing and does not crash. Covered by the Task 1 validation test, which makes every id resolve.
- **Screen readers:** each illustration is `aria-hidden`, so its captions are not read twice. Covered by the Task 2 assertion.
- **The `map` story:** it no longer shows the flow preview on the detail page, but `visual` stays in place for the slide popup. Covered by the Task 2 test.

---

### Task 1: Data and copy

**Files:**
- Modify: `content/site.json` (MapTrack `stories[].long`, add `illustration`)
- Modify: `src/lib/site.ts:20` (the `Story` type)
- Test: `tests/content.test.mjs`

**Interfaces:**
- Produces: `Story.illustration?: string`. The ids are exactly `reports`, `offline`, `map`, `audit`, `collab`, `sso`.

- [ ] **Step 1: Write the failing test** `MapTrack feature stories have impact copy and illustrations` in `tests/content.test.mjs`:
  - every MapTrack story except `joining` has `illustration === story.id`;
  - `joining` has no `illustration`;
  - each feature story's `long.length >= 3`, and each paragraph is `[en, id]` with both strings non-empty;
  - the MapTrack JSON has no digit followed by `%`, `x` or ` hours` (a guard against invented metrics): `assert.doesNotMatch(JSON.stringify(mt.stories), /\d+\s*(%|x\b| hours)/)`.
- [ ] **Step 2: Run** `npm test`. Expect it to FAIL on the new test.
- [ ] **Step 3: Add `illustration?: string` to `Story`** and update its doc comment ("id of a before/after drawing on the detail page").
- [ ] **Step 4: Rewrite the `long` paragraphs of the 6 feature stories** (en and id) as three paragraphs: problem, built (plain words first, then a little tech), impact. Leave `joining` as it is. Impact sources:
  - **collab:** bulk actions save time versus editing one by one; comments keep discussion on each asset in one place.
  - **offline:** crews keep recording with no signal, and data syncs automatically when signal returns.
  - **sso:** clients manage staff in their own Microsoft Entra ID. Staff don't need a separate password, leavers lose access once IT disables them, and the client's sign-in rules such as MFA apply.
  - **reports:** the manual preparation step is gone.
  - **map:** dispatchers inspect a vehicle from the map instead of cross-referencing tables.
  - **audit:** each asset has a tracked condition history, and audit reports are consistent instead of manual checklists.

  Model the tone on the agreed example: *"Before, changing or removing many assets meant doing it one by one. / I added multi-select to the asset list, so users pick dozens of assets and edit or delete them in one step. / Routine clean-up, like tidying data after an audit, became much faster."*
- [ ] **Step 5: Run** `npm test`. Expect PASS.
- [ ] **Step 6: Commit:** `git commit -m "feat: expand MapTrack stories with problem and impact copy"`

### Task 2: Illustrations on the detail page

**Files:**
- Create: `src/components/slides/illustrations/BeforeAfter.tsx`, `index.ts`, and `ReportsIllustration.tsx`, `OfflineIllustration.tsx`, `MapIllustration.tsx`, `AuditIllustration.tsx`, `CollabIllustration.tsx`, `SsoIllustration.tsx`
- Modify: `src/components/StorySections.tsx`, `src/styles/mockups.css`
- Test: `tests/browser/portfolio.spec.js`, `tests/content.test.mjs`

**Interfaces:**
- Consumes: `Story.illustration` from Task 1.
- Produces:
  - `BeforeAfter({ before, after }: { before: { caption: string; children: ReactNode }; after: { caption: string; children: ReactNode } })`. It renders `<figure class="ba" aria-hidden="true">` with two `.ba-panel` children (`.ba-before`, `.ba-after`), each with a `.ba-tag` ("BEFORE" / "AFTER") and a `.ba-caption`.
  - `illustrationFor(id: string): ComponentType | undefined` in `index.ts`.

- [ ] **Step 1: Write the failing tests.**
  - **Content test:** every MapTrack `illustration` id is a key in the registry. Read `index.ts` as text and check that each id appears as a key, the same way the existing tests read source.
  - **Build test:** `dist/work/maptrack/index.html` has 6 `class="ba"` matches.
  - **Browser test** `maptrack detail shows before/after under each feature story`:
    - `#sso .ba` is visible;
    - `#joining .ba` has count 0;
    - `.ba` has `aria-hidden="true"`;
    - `#map .story-section-visual` has count 0;
    - at viewport 390×844, the `.ba-after` box top is greater than the `.ba-before` box bottom (stacked), and `document.documentElement.scrollWidth <= 390`.
- [ ] **Step 2: Run** `npm test` and `npx playwright test tests/browser/portfolio.spec.js`. Expect the new tests to FAIL.
- [ ] **Step 3: Build `BeforeAfter` and the six illustrations.** Each one is a "before" sketch (grey, muted) and an "after" sketch (palette accents):
  - **reports:** a stack of loose paper with a pencil, then a form with an arrow pointing to a neat PDF page.
  - **offline:** a phone with no-signal bars and an error mark, then a phone with an OFFLINE badge, saved rows and a sync arrow.
  - **map:** three small tables with cross-check lines, then map pins with one selected and a detail drawer.
  - **audit:** a paper checklist with a pen, then a tag scan leading to a condition timeline with dots.
  - **collab:** rows each with their own edit icon, then rows with ticked checkboxes and one action button, plus a comment bubble.
  - **sso:** a separate username and password form, then a single "Sign in with work account" button and a key/shield.

  Captions are one line each, matching the Task 1 impact.
- [ ] **Step 4: Wire `StorySections`.** After the paragraphs, render `illustrationFor(story.illustration)` when it is defined. Render the flow preview only when `story.visual && !story.illustration`.
- [ ] **Step 5: Add `.ba*` styles in `mockups.css`.**
  - The panels sit side by side in a two-column grid and collapse to one column at `max-width: 600px`.
  - Colours come from `var(--accent*)`.
  - No animation.
- [ ] **Step 6: Run** `npm run check`, `npm test` and `npx playwright test`. Expect everything to PASS, including the existing hash-link test.
- [ ] **Step 7: Commit:** `git commit -m "feat: add before/after illustrations to MapTrack stories"`
