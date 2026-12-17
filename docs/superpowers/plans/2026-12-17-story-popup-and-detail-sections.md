# Story Popup and Detail Sections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Clicking a story on a work slide opens a popup with the fuller story and a link to the matching story section on the detail page, which is now split into story sections.

**Architecture:** One `stories` source in `content/site.json` feeds the slide chain, a native `<dialog>` popup, and the detail page sections. Visuals reuse the mockup registry by key.

**Tech Stack:** React 19, TanStack Start/Router, plain CSS (`src/styles/theme.css`), `node --test` content tests, Playwright browser tests.

**Spec:** `docs/superpowers/specs/2026-12-17-story-popup-and-detail-sections-design.md`

## Global Constraints

- No invented facts: anything not already in `content/site.json` stays `.......`.
- Localized text uses the existing `Localized` array convention (`[en, id, zh?]`), read with `localized()`.
- Story clicks never trigger the card link or the deck zoom (`e.stopPropagation()`).
- Commit messages: single line, no trailers, no issue IDs.
- Run `npm test`, `npm run check` and `npm run test:browser` before calling a task done.

## Review Focus

- Opening a popup, then pressing Esc or clicking the backdrop: dialog closes and focus returns to the story button (Task 2 test).
- "Read more" link from the popup lands on the detail page scrolled to that section, not the top (Task 3 test checks the section is in the viewport).
- Popup on the mobile viewport: dialog fits the screen and scrolls inside, it does not overflow (Task 2 test, mobile project).
- Switching the site language while on a slide: popup text follows `lang` (Task 2 test reads the Indonesian title after switching).
- Duplicate or malformed story `id` in content: validation fails with a clear message (Task 1 test).

---

### Task 1: Richer story data

**Files:**
- Modify: `src/lib/site.ts`, `scripts/validate.mjs`, `content/site.json`
- Test: `tests/content.test.mjs`

**Interfaces:**
- Produces: `type Story = { id: string; icon?: string; title: Localized; body: Localized; long: Localized[]; visual?: string }`. `long` is a list of paragraphs. `visual` is a key in the mockup registry (`teazzi`, `maptrack`, …). The `detail` field is removed.

- [ ] **Step 1: Update failing tests** in `tests/content.test.mjs`. Replace the `detail` case and add:
  - `stories=[{id:'a',title:['x']}]` fails matching `/stories\[0\]\.body/`
  - `stories=[{id:'a',title:['x'],body:['y']}]` fails matching `/stories\[0\]\.long/`
  - `stories=[{id:'Bad Id',title:['x'],body:['y'],long:[['z']]}]` fails matching `/stories\[0\]\.id/`
  - two stories with `id:'a'` fail matching `/stories\[1\]\.id/`
  - `visual:'nope'` fails matching `/stories\[0\]\.visual/`
  - for `teazzi` and `maptrack`, every story has `id`, `body` and a non-empty `long`
- [ ] **Step 2: Run** `npm test`. Expected: the new cases FAIL.
- [ ] **Step 3: Implement validation.** `id` matches `/^[a-z0-9-]+$/` and is unique per project. `body` uses `loc`. `long` is a non-empty array of `loc`. `visual`, when present, is one of the five mockup slugs (hardcode the list in `validate.mjs`). Update the `Story` type.
- [ ] **Step 4: Rewrite the stories** for `teazzi` and `maptrack` in `site.json`. Order: join (when, as what) → project(s) → role → specific work → impact. `title` stays one short line. `body` is 3–4 sentences. `long` holds 1–3 paragraphs that absorb the project's `problem` and `built` facts. Facts come only from the current `oneLiner`, `problem`, `built`, `experience`; unknowns stay `.......`. Set `visual: "teazzi"` on Teazzi product stories and `visual: "maptrack"` on MapTrack product stories.
- [ ] **Step 5: Run** `npm test && node scripts/validate.mjs`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "feat: add popup and section text to work stories"`

### Task 2: Story popup on the slide

**Files:**
- Create: `src/components/slides/StoryDialog.tsx`
- Modify: `src/components/slides/StoryChain.tsx`, `src/components/slides/ProjectSlide.tsx`, `src/styles/theme.css`
- Test: `tests/browser/slides.spec.js` (replace the test `stories expand on the work slides`)

**Interfaces:**
- Consumes: `Story` from Task 1, `mockupFor(slug)` from `mockups/index.ts`.
- Produces: `StoryChain({ stories, slug }: { stories: Story[]; slug: string })` and `StoryDialog({ story, slug, onClose }: { story: Story | null; slug: string; onClose: () => void })`. The link href is `/work/${slug}/#${story.id}`.

- [ ] **Step 1: Write the failing browser test** `story popup opens from the work slides`:
  - 5 `.story-chain .story button` on `#work-teazzi`, each with `aria-haspopup="dialog"`
  - clicking the 2nd button shows `dialog.story-dialog[open]`, containing that story's title text and a link `.story-dialog-more` with href `/work/teazzi/#<id of story 2>`
  - Esc closes it (`dialog[open]` count 0) and the 2nd button is focused
  - reopen, click at the backdrop (e.g. `page.mouse.click(5, 5)`): dialog closes
  - after a close, the URL is still `#work-teazzi`
  - on the `mobile` project: `dialog.scrollHeight` may exceed the viewport only if `getComputedStyle(dialog).overflowY` is `auto`, and the dialog box stays within the viewport
  - switch the language to Indonesian (use the existing language toggle the other tests use), open story 1: the dialog shows the `id` title
  - MapTrack: opening its first story does not change the URL
  - the mockup cover link still goes to `/work/teazzi/` (keep the existing assertion)
- [ ] **Step 2: Run** `npx playwright test tests/browser/slides.spec.js -g "story popup"`. Expected: FAIL.
- [ ] **Step 3: Implement.** `StoryChain` keeps one `selected` index and drops the inline expand. Buttons get `aria-haspopup="dialog"`. `StoryDialog` follows the `BookDialog` pattern in `src/components/home/Writing.tsx`: `showModal()` when `story` is set, close on `cancel`, `close`, the ✕ button and backdrop clicks (`e.target === dialog`). On close, focus goes back to the opener. Content: icon + title as `h3`, the `visual` mockup if set, `body`, and "Read more →" (use a `ui` string, adding `readMore` to the `copy` in en/id/zh if none exists). Stop propagation on every click inside. Style: card palette, `max-height: calc(100dvh - 2rem)`, `overflow-y: auto`. Remove the old `.story-detail` CSS.
- [ ] **Step 4: Run** the browser tests and `npm run check`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: open work stories in a popup"`

### Task 3: Story sections on the detail page

**Files:**
- Create: `src/components/StorySections.tsx`
- Modify: `src/routes/work/$slug.tsx`, `src/styles/theme.css`
- Test: `tests/browser/portfolio.spec.js`

**Interfaces:**
- Consumes: `Story` (Task 1), the `/work/<slug>/#<id>` link (Task 2).
- Produces: `StorySections({ project }: { project: Project })`, which renders `<section id={story.id} className="story-section">` per story.

- [ ] **Step 1: Write the failing test** `detail page tells the story in sections`:
  - `/work/teazzi/` has one `.story-section` per teazzi story, in content order, each `h2` equal to the story's en title
  - the `teazzi` visual sections contain `.story-section-visual`
  - the flow diagram and `.work-stack` come after the last `.story-section`
  - there is no longer an `h2` with text `Problem`
  - from the slide popup, clicking "Read more" lands on `/work/teazzi/#<id>` with that section `toBeInViewport()`
  - a direct visit to `/work/maptrack/#<last id>` has that section in the viewport
- [ ] **Step 2: Run** `npx playwright test tests/browser/portfolio.spec.js -g "in sections"`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `CaseStudy`, when `project.stories` exists, render `<StorySections>` in place of the `problem` and `built` sections. Keep the diagram and stack after it. Projects without stories keep today's layout. Each section has the title as `h2`, the visual mockup (wrapped in `.story-section-visual`), and the `long` paragraphs (English, matching the current page). If the hash does not scroll after the zoom arrival, scroll `document.getElementById(hash)` into view in an effect after mount.
- [ ] **Step 4: Run** `npm test && npm run check && npm run test:browser`. Expected: all PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: split work detail pages into story sections"`
