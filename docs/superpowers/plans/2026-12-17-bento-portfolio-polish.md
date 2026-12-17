# Bento Portfolio Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn every homepage slide into a glanceable bento-tile layout, add a Skills slide, and fill every `.......` with invented content in EN/ID/ZH.

**Architecture:** New content fields in `content/site.json` (validated by `scripts/validate.mjs`, typed in `src/lib/site.ts`) feed slide components that render a shared `.bento` / `.tile` CSS grid. Long text moves off slides into the existing `StoryDialog` popup and `/work/<slug>` pages. Deck mechanics (`usePagedDeck`, zoom, i18n) are untouched except for one added slide.

**Tech Stack:** TanStack Start (React 19, prerender), plain CSS in `src/styles/theme.css`, GSAP deck, `node --test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-17-bento-portfolio-polish-design.md`

## Global Constraints

- All localized values are `[en, id, zh]` arrays; every new copy key exists in `copy.en`, `copy.id`, `copy.zh`.
- No `.......` anywhere in `content/site.json` after Task 1.
- Every invented value is listed in `docs/placeholder-content.md` as `field path → invented value`. Nothing on the live site marks it.
- Say "QRIS checkout"; never claim BCA payments are live.
- Existing slide ids stay: `intro, work-teazzi, work-maptrack, experience, side-projects, writing, contact`; `skills` is inserted after `intro`.
- `npm run check`, `npm test`, `npm run test:browser` pass at the end of every task.
- Commit messages: single line, conventional, no trailers.

## Review Focus

1. Phone 390×660: bento slides overflowing the paged card. Expected: every tile visible or the slide uses existing `SlidePages` sub-pages (test in Task 2, extended per slide).
2. ZH locale: long Chinese strings or missing keys falling back to EN silently. Expected: validator fails on a missing zh value (Task 1).
3. Reduced motion / no JS: tiles readable and popups' content reachable via `/work/<slug>` links (Task 4, Task 5).
4. Keyboard: Experience tile and "See the story" open popups, Esc closes, focus returns to the opener (Tasks 4, 5).
5. Deck dots and next/prev disabled state off by one after adding the Skills slide (Task 3).

---

### Task 1: Content model and invented content

**Files:**
- Modify: `content/site.json`, `content/schema.json`, `scripts/validate.mjs`, `src/lib/site.ts`
- Create: `docs/placeholder-content.md`
- Test: `tests/content.test.mjs`

**Interfaces:**
- Produces (in `src/lib/site.ts`):
  - `type Stat = { value: string; label: Localized }`
  - `type Feature = { icon: string; label: Localized }`
  - `type Skill = { id: string; icon: string; title: Localized; line: Localized; tools: string[] }`
  - `Site.stats: Stat[]` (intro tiles, exactly 3), `Site.skills: Skill[]` (exactly 4: `backend, frontend, mobile, product`)
  - `Project.stats?: Stat[]` and `Project.features?: Feature[]` (required, 2 each, on featured projects)
  - new copy keys in all locales: `introPitch`, `skillsHeading`, `seeStory`, `aboutMe`, `downloadCv`
  - `introOpenTo` becomes the full "Open to Fullstack / Product Engineer roles, remote or Jakarta" line; `experienceHeading` becomes "My journey"

- [ ] **Step 1: Write failing tests** in `tests/content.test.mjs`:
  - `test('no placeholder dots remain')`: `assert.doesNotMatch(fs.readFileSync('content/site.json','utf8'), /\.{3,}/)`
  - `test('stats, skills and project tiles are complete')`: `original.stats.length === 3`; `original.skills.map(s=>s.id)` deep-equals `['backend','frontend','mobile','product']`; each featured project has `stats.length === 2` and `features.length === 2`; every `label`/`title`/`line` has 3 non-empty strings.
  - `test('validator rejects a missing zh skill line')`: clone `original`, set `skills[0].line = ['a','b']`, expect `validate(clone)` to report `skills[0].line`.
  - `test('articles: at least three')`: `original.articles.length >= 3`.
- [ ] **Step 2:** Run `npm test` → the four new tests FAIL.
- [ ] **Step 3:** Add the types, validator rules (mirroring the existing `stories` checks, using the existing localized-text helper) and schema entries. Fill `site.json`: replace every `.......` (introThree, Zero One summary, Teazzi impact story title/body/long, MapTrack industry + collaborators in summary and stories, freelance summary), add `stats`, `skills`, project `stats`/`features` (Teazzi: `500+` orders/day, `8` outlets; features 🔌 Moka POS, 📱 QRIS checkout + live tracking; MapTrack: builder invents in the same shape), two invented Medium articles (`url` set, existing cover `image` style), and the new copy keys. Write all three locales. Remove the `introThree` requirement only if the slide no longer uses it (Task 4 keeps it for the About popup, so keep it).
- [ ] **Step 4:** Write `docs/placeholder-content.md`: a table of every invented field path and its EN value.
- [ ] **Step 5:** Run `npm test` and `node scripts/validate.mjs` → PASS.
- [ ] **Step 6:** Commit `feat: fill portfolio content and add stats and skills data`.

### Task 2: Bento tile primitives

**Files:**
- Modify: `src/styles/theme.css`
- Create: `src/components/slides/Tile.tsx`
- Test: `tests/browser/slides.spec.js`

**Interfaces:**
- Produces: `Tile({ as?: 'div' | 'button' | 'a', tone?: 'plain' | 'accent' | 'accent2' | 'dark' | 'glass', span?: 1 | 2 | 3, rows?: 1 | 2, className?, ...rest })` rendering `.tile.tile--<tone>` with `--span`/`--rows`; `StatTile({ stat: Stat })` rendering `.tile-stat` (`.tile-value` + `.tile-label`, localized via `usePortfolio().lang`). CSS: `.bento` grid (desktop: 4 columns, gap 12px, tiles radius 18px; ≤ 720px: 2 columns; ≤ 420px: 1 column, spans collapse), tones use the slide's `--card`/`--accent*` variables.

- [ ] **Step 1: Write failing test** `test('bento tiles fit inside every slide on a phone')` in the `phone layout` describe: for each `[data-slide]` with a `.bento`, after navigating to it, every `.tile` bounding box lies within the slide card's box (or within the current `SlidePages` page).
- [ ] **Step 2:** Run `npx playwright test -g "bento tiles"` → FAIL (no `.bento` yet ⇒ assert at least one bento exists).
- [ ] **Step 3:** Implement `Tile`, `StatTile`, and the CSS.
- [ ] **Step 4:** The test stays red until Task 4 adds the first bento; mark it `test.fixme` here and un-fixme it in Task 4.
- [ ] **Step 5:** Commit `feat: add bento tile primitives`.

### Task 3: Skills slide

**Files:**
- Create: `src/components/slides/SkillsSlide.tsx`
- Modify: `src/components/slides/SlideDeck.tsx` (insert after `IntroSlide`; dots count `featuredProjects.length + 5`), `src/styles/theme.css` (skills palette: dark green `#1f2a24`)
- Test: `tests/content.test.mjs`, `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: `site.skills`, `Tile`, copy `skillsHeading`.
- Produces: `<section id="skills" data-slide data-card="skills" aria-labelledby="skills-title">` with one `.tile` per skill (icon, title, line, tools as a short `·`-joined line).

- [ ] **Step 1:** Update `homepage prerenders slides in order` to expect `['intro','skills','work-teazzi','work-maptrack','experience','side-projects','writing','contact']`; add browser test `test('dots match slide count and last slide disables next')`: `.deck-dots i` count equals `[data-slide]` count; after `End`/paging to `contact`, `[data-deck-next]` is disabled.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement the slide; fix any keyboard test that hard-codes slide indexes.
- [ ] **Step 4:** `npm run build && npm test && npm run test:browser` → PASS.
- [ ] **Step 5:** Commit `feat: add skills slide`.

### Task 4: Intro bento and About popup

**Files:**
- Modify: `src/components/slides/IntroSlide.tsx`, `src/styles/theme.css`
- Create: `src/components/slides/AboutDialog.tsx` (native `<dialog>`, same pattern as `StoryDialog`: Esc, close button, backdrop; returns focus)
- Test: `tests/content.test.mjs`, `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: `site.stats`, `StatTile`, copy `role`, `introPitch`, `introOne`, `introTwo`, `introThree`, `introOpenTo`, `aboutMe`.
- Produces: intro layout = name tile (kicker `role`, `<h1 id="intro-title">`, `introPitch`, button `aboutMe` opening `AboutDialog`) spanning 2×2, portrait tile with `introNowBadge`, 3 stat tiles, dark bar tile with `introOpenTo` + `seeWork` link to `#work-teazzi`. `introOne/Two/Three` render only in `AboutDialog`.

- [ ] **Step 1:** Change the prerender assertion from `introOne` to `introPitch`; add browser tests `test('about popup opens from intro and returns focus')` (click `aboutMe`, dialog visible containing `introTwo` text start, Esc closes, focus on the button) and un-fixme Task 2's bento test.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. No-JS fallback: `aboutMe` is an `<a href="#about-text">` upgraded to a button on hydration; the dialog's text block `#about-text` is prerendered and shown inline by CSS when the page is not hydrated (reuse whatever flag the site already uses to detect JS; grep `no-js`/`data-js` in `src/routes/__root.tsx`).
- [ ] **Step 4:** Full test suite → PASS; screenshot `#intro` at d/m/s with `.shoot.tmp.mjs` and check by eye.
- [ ] **Step 5:** Commit `feat: turn intro into bento tiles with about popup`.

### Task 5: Project slides as bento

**Files:**
- Modify: `src/components/slides/ProjectSlide.tsx`, `src/components/slides/StoryChain.tsx`, `src/components/slides/StoryDialog.tsx`, `src/styles/theme.css`
- Test: `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: `Project.stats`, `Project.features`, `StatTile`, `Tile`, copy `seeStory`.
- Produces: `StoryDialog` gains `onPrev?: () => void; onNext?: () => void` and shows "n / total"; `StoryChain` gains `variant?: 'list' | 'button'` — `'button'` renders one `seeStory` button opening story 0 with prev/next. Project slide = kicker + title tile, mockup tile (2 rows), 2 stat tiles, 2 feature tiles, `seeStory` button, `viewDetail` link. Stack chips removed from the slide (the detail page already renders `project.stack`).

- [ ] **Step 1: Tests:** `test('see the story walks through every story')`: on `#work-teazzi`, click `seeStory`, dialog shows story 1 title, Next ×(n−1) reaches the last title, Next is disabled/hidden there, Esc returns focus to the button. `test('project slide has no stack chips')`: `#work-teazzi .chips` count 0. Update any test relying on `.story-toggle` on the slide.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement; clicks inside the card must still `stopPropagation` so the zoom only fires from `viewDetail`.
- [ ] **Step 4:** Full suite → PASS; screenshot both project slides d/m/s.
- [ ] **Step 5:** Commit `feat: render project slides as bento tiles`.

### Task 6: Experience as tiles with popup

**Files:**
- Modify: `src/components/slides/ExperienceSlide.tsx`, `src/styles/theme.css`
- Create: `src/components/slides/ExperienceDialog.tsx`
- Test: `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: existing sorted `entries`, `companyHTML`, `CopyAction`, `Tile`.
- Produces: row of 5 tiles (period, company, role), newest first, current job `tone="accent"`; tile is a `<button>` opening `ExperienceDialog({ entry, onClose })` that shows the old detail panel content (period, role, company, summary, highlights, stack, recommendation). LinkedIn/CV buttons stay. Phone keeps the existing `SlidePages` split.

- [ ] **Step 1: Tests:** `test('experience tile opens its summary')`: click the second tile, dialog contains `site.experience` role/period of that entry, Esc returns focus. Update `experience splits into pages` selectors if `.timeline-item` is renamed (keep the class on the tile to avoid churn).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement; drop the hover-to-select panel.
- [ ] **Step 4:** Full suite → PASS; screenshot d/m/s.
- [ ] **Step 5:** Commit `feat: show experience as tiles with popup`.

### Task 7: Side projects, Writing, Contact polish

**Files:**
- Modify: `src/components/slides/SideProjectsSlide.tsx`, `WritingSlide.tsx`, `ContactSlide.tsx`, `src/styles/theme.css`
- Test: `tests/content.test.mjs`, `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: `Tile`, `site.articles` (3), `site.socials`, `site.profile.email`, copy `downloadCv`.
- Produces: side-project cards and article covers wrapped in `.bento` tiles; contact = heading tile + one line + tiles for Email (`mailto:`), LinkedIn, GitHub, Download CV (`/cv.pdf` if present in `public/`, else the existing `viewCv` target).

- [ ] **Step 1: Tests:** prerender test asserts all three article titles appear in `index.html`; browser test `test('contact offers email, linkedin, github and cv')` checks four links with the expected hrefs.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm run check && npm test && npm run test:browser` → PASS; screenshot all slides d/m/s and review the whole deck by eye.
- [ ] **Step 5:** Commit `feat: polish side projects, writing and contact as tiles`.
