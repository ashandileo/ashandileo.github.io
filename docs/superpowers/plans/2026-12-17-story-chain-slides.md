# Story Chain Slides Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the one-liner paragraph on the Zero One (Teazzi) and MapTrack slides with an expandable chain of small stories that are stored as data in `content/site.json`.

**Architecture:** Projects get an optional `stories` array that the validator checks. A new `StoryChain` component renders it inside `ProjectSlide` in place of `.slide-oneliner`. A new optional `slideTitle` overrides the slide heading without touching the detail page. The kicker shows the role from the linked experience entry plus the period.

**Tech Stack:** TanStack Start + React 19, TypeScript, plain CSS (`src/styles/theme.css`), `node --test` (content), Playwright (browser).

**Spec:** `docs/superpowers/specs/2026-12-17-story-chain-slides-design.md`

## Global Constraints

- Every user-facing string is a `Localized` array in `[en, id]` order, following the `loc` rule in `scripts/validate.mjs` (1–3 strings).
- Never invent facts. Write `.......` wherever a detail is not already in `site.json`.
- No changes to the mockups, the MapTrack demo, the stack chips, the detail pages (`/work/$slug`) or the slide layout.
- No view switcher.
- Commits are single-line conventional messages, with no Co-Authored-By trailer and no author overrides (user's CLAUDE.md).

## Review Focus

- A project without `stories` (side projects, and any future one) must still render its one-liner. Covered in the Task 2 browser test.
- A story with an empty `detail` or a missing Indonesian string must fail validation or fall back to English (`localized` falls back to `[0]`). Covered in the Task 1 validator test.
- Keyboard users must be able to toggle stories with Enter/Space, and `aria-expanded` must reflect the state. Covered in Task 2.
- Clicking a story on the MapTrack slide must not trigger the deck's zoom navigation. When the card is not interactive the whole card is an `<a>`, so a button inside it would be invalid HTML. Covered in Task 2.
- On paged phone widths, the slide must still fit when a story is open. Covered by the Task 2 mobile screenshot check.

---

### Task 1: `stories` and `slideTitle` data + validation

**Files:**
- Modify: `src/lib/site.ts`, where `Project` gains `stories?: Story[]; slideTitle?: string` and `export type Story = { icon?: string; title: Localized; detail: Localized }`
- Modify: `scripts/validate.mjs` (next to the `built` check, around line 83)
- Modify: `content/site.json` (projects `teazzi` and `maptrack`)
- Test: `tests/content.test.mjs`

**Interfaces:**
- Produces: the `Story` type, `Project.stories`, and `Project.slideTitle`, all consumed by Task 2.

- [ ] **Step 1: Write the failing tests.** Add these cases to the existing `[mutate, pattern]` table (line 48):
  - `s => s.projects[0].stories = []` throws `/stories/`
  - `s => s.projects[0].stories = [{ title: ['x'] }]` throws `/stories\[0\]\.detail/`
  - `s => s.projects[0].stories = [{ title: ['x'], detail: ['y'], icon: 5 }]` throws `/stories\[0\]\.icon/`
  - `s => s.projects[0].slideTitle = ''` throws `/slideTitle/`

  Also add a test named `featured projects tell their story`. It asserts that `teazzi` and `maptrack` each have `stories.length >= 4` and that `teazzi.slideTitle === 'Zero One Group'`.
- [ ] **Step 2: Run the tests and confirm they fail.** Run `npm test`. Expected: the new cases FAIL.
- [ ] **Step 3: Implement the validation.** `stories`, when present, must be a non-empty array. Each item is an object with `loc(title)`, `loc(detail)`, and an optional non-empty string `icon`. `slideTitle`, when present, must be a non-empty string. Then add the TS types.
- [ ] **Step 4: Write the content (en + id) in `site.json`.**
  - Add `"slideTitle": "Zero One Group"` to `teazzi`.
  - `teazzi` stories, in this order:
    1. 👋 Joined Zero One as a Software Product Engineer, working fullstack on client products with the PM and designer.
    2. 🧋 Teazzi: the Go API, the customer PWA and the back office, using facts from the current `built` groups.
    3. 🔌 Moka POS integration: syncs orders, payments and refunds.
    4. 🛡️ Sampoerna: security findings fixed across their apps, with `.......` for which apps, what was found, and the stack.
    5. 📈 Impact: `.......` (outlets, orders, team size).
  - `maptrack` stories, using only facts from its current `oneLiner` and experience summary and keeping their `.......` gaps:
    1. 👋 Freelance for MapTrack, 2024–2026, an Australian ....... company.
    2. 📄 AI-generated PDF reports with OpenAI.
    3. 📶 Offline-first data layer for field crews.
    4. 🗺️ Interactive asset map for dispatchers.
  - Keep `oneLiner` unchanged, because the detail page still uses it.
- [ ] **Step 5: Run the checks and confirm they pass.** Run `npm test && node scripts/validate.mjs && npm run typecheck`. Expected: all pass.
- [ ] **Step 6: Commit.** `git commit -m "feat: add story data for the Zero One and MapTrack slides"`

### Task 2: `StoryChain` component on project slides

**Files:**
- Create: `src/components/slides/StoryChain.tsx`
- Modify: `src/components/slides/ProjectSlide.tsx`
- Modify: `src/styles/theme.css`
- Test: `tests/browser/slides.spec.js`, plus the slide-order and `href` assertions in `tests/content.test.mjs` (both must keep passing)

**Interfaces:**
- Consumes: `Story` and `Project.stories` / `slideTitle` from Task 1, `localized(value, lang)`, and `usePortfolio().lang`.
- Produces: `export function StoryChain({ stories }: { stories: Story[] }): JSX.Element`

- [ ] **Step 1: Write the failing browser test `stories expand on the work slides`.**
  - On `#work-teazzi`, the heading text is `Zero One Group` and `.story-chain .story` has 5 items, each with a `button[aria-expanded="false"]`.
  - Clicking the first button sets `aria-expanded="true"` and makes its detail visible. Clicking a second button leaves the first one open.
  - Focusing the button and pressing `Enter` toggles it.
  - On `#work-maptrack`, clicking a story leaves `page.url()` unchanged.
  - No `.story-chain` appears inside `#side-projects`.
  - On the `mobile` project, after opening one story, the active slide's `scrollHeight <= clientHeight + 1`.
- [ ] **Step 2: Run the test and confirm it fails.** Run `npm run build && npx playwright test -g "stories expand"`. Expected: FAIL.
- [ ] **Step 3: Implement `StoryChain`.**
  - It renders an `<ol className="story-chain">`.
  - Each item is an `<li className="story">` holding a `<button type="button" aria-expanded aria-controls>` with the icon and title, and a detail `<p id hidden={!open}>`.
  - The open state is a `Set<number>` held in `useState`.
  - The button calls `e.stopPropagation(); e.preventDefault()` so that clicks never reach the card link or the zoom handler.
- [ ] **Step 4: Wire `StoryChain` into `ProjectSlide`.**
  - Heading: `project.slideTitle ?? project.title`.
  - Kicker: `[site.experience[project.experienceIndex]?.role ?? project.role, project.period ?? project.year].join(' · ')`.
  - Text: when `project.stories?.length`, render `<StoryChain>` instead of `.slide-oneliner`.
  - MapTrack is a non-interactive card, so its whole card is an `<a>`. When a project has stories, render its card as the non-link `div` variant, and keep the "view detail" text as a real `<a className="slide-more">` linking to the detail page with the existing zoom handler. This avoids putting a button inside a link.
- [ ] **Step 5: Add the styles.**
  - Each story is a row with a left accent border in `var(--accent-2)`, on the cream text of the card.
  - The detail uses the `--ink-muted` tone, matching `.slide-oneliner` sizes.
  - Add a paged-deck override matching the `.slide-oneliner` rule at line 125.
  - Under `prefers-reduced-motion`, there is no transition.
- [ ] **Step 6: Run all checks and confirm they pass.** Run `npm run check && npm test && npx playwright test`. Expected: all pass. The existing `homepage prerenders slides in order` test passes unchanged.
- [ ] **Step 7: Commit.** `git commit -m "feat: show work slides as an expandable story chain"`
