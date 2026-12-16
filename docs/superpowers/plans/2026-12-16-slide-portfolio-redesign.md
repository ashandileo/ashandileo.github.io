# Slide Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the homepage into a warm-light sequence of slides (Intro → Teazzi → MapTrack → Experience → Side projects → Writing → Contact) where each project slide zooms into a prerendered `/work/<slug>` detail page.

**Architecture:** Content stays in `content/site.json`; `projects` gains optional case-study fields and a `featured` flag, and Teazzi and MapTrack become featured projects. The homepage is rebuilt from small slide components. GSAP (ScrollTrigger + `useGSAP`) drives slide progress and an expand-then-navigate zoom; all of it is layered on top of plain, readable HTML. Dark mode and the theme toggle are removed.

**Tech Stack:** TanStack Start (static prerender), React 19, TypeScript, GSAP + `@gsap/react`, node:test, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-16-slide-portfolio-redesign-design.md`

## Global Constraints

- Background `#FAF6EF`, ink `#231F20`. Light theme only; no `data-theme="dark"`, no `ds.theme` storage reads.
- Teazzi palette: navy `#203D96`, gold `#C78E39`, gold gradient `#D3AF77`→`#B5905E`, bronze `#967C65`, green `#79B64C`, black `#231F20`.
- Teazzi copy says "QRIS checkout". The strings "BCA" and "live" are forbidden in Teazzi copy.
- No hard scroll-jacking: no `preventDefault` on wheel/touch/keydown; ScrollTrigger `snap` only, never pinned scroll locks longer than one slide.
- `prefers-reduced-motion: reduce` → no GSAP timelines run; JS off → every slide and detail fully readable, links are plain `<a href>`.
- GSAP is imported only in client code (inside `useGSAP`/effects), never at module top of a route rendered during prerender. Check the current GSAP + `@gsap/react` docs (Context7 `/websites/gsap`, `/greensock/react`) before writing GSAP code.
- New localized arrays may hold only English (`[en]`); id/zh fall back to `en`.
- Diagrams render only when a project has `diagram`. Only Teazzi has one.
- Existing gates stay green: `npm run check`, `npm test`, `npm run test:browser`.

## Review Focus

1. Keyboard-only visitor (Tab/Enter, PageDown, Space) moves through every slide and opens a detail → focus lands on the detail `<h1>`. (Task 6 test)
2. Browser Back from a detail returns to the same slide, not the top. (Task 6 test)
3. Reduced-motion visitor clicks a slide → navigates immediately, no expand animation, no stuck overlay. (Task 6 test)
4. Narrow phone (390×844): slides are never cut off; long Teazzi detail scrolls normally. (Task 7 test)
5. Project with no `diagram` and only English text renders its detail and slide without empty boxes in `id`/`zh`. (Task 2 test)

---

## File Structure

- `content/site.json`, `content/schema.json`, `scripts/validate.mjs` — data + validation for case-study fields.
- `src/lib/site.ts` — `Project` type, `localized()` fallback helper, `featuredProjects`, `sideProjects`.
- `src/styles/theme.css` (new) — tokens and base light theme; replaces dark/light switching in `public/assets/folio/enhancements/*.css`.
- `src/components/slides/` (new): `SlideDeck.tsx`, `IntroSlide.tsx`, `ProjectSlide.tsx`, `ExperienceSlide.tsx`, `SideProjectsSlide.tsx`, `WritingSlide.tsx`, `ContactSlide.tsx`, `FlowDiagram.tsx`, `useDeckMotion.ts`, `useZoomNavigate.ts`.
- `src/routes/index.tsx` — renders `SlideDeck`.
- `src/routes/work/$slug.tsx` — case-study detail template.
- `src/routes/__root.tsx`, `src/components/home/Masthead.tsx` — theme removal.
- Tests: `tests/content.test.mjs`, `tests/browser/portfolio.spec.js`, new `tests/browser/slides.spec.js`.

---

### Task 1: Remove dark mode and introduce the warm-light theme

**Files:**
- Modify: `src/routes/__root.tsx`, `src/components/home/Masthead.tsx`, `src/components/home/Portrait.tsx`, `src/routes/index.tsx` (theme-color meta), `public/assets/folio/enhancements/*.css` (delete `[data-theme=dark]` blocks), `scripts/screenshots.mjs`, `scripts/postbuild.mjs` (theme refs)
- Create: `src/styles/theme.css`
- Test: `tests/browser/portfolio.spec.js`, `tests/content.test.mjs`

**Interfaces:**
- Produces: CSS custom properties `--bg:#FAF6EF`, `--ink:#231F20`, `--ink-muted`, `--line`, `--accent` (per-slide override), `--accent-2`, `--accent-3`; class `.slide` scope sets `--accent*` from inline style.

- [ ] **Step 1: Write failing tests.** In `content.test.mjs` add `test('prerender is light-only')`: `assert.doesNotMatch(html,/data-theme="dark"/)`, `assert.doesNotMatch(html,/ds\.theme/)`, `assert.match(html,/name="theme-color" content="#FAF6EF"/i)`. In `portfolio.spec.js` remove theme-toggle steps from the "renders, changes language and theme…" test (rename to "…changes language…") and add `expect(page.getByRole('button',{name:/theme/i})).toHaveCount(0)`.
- [ ] **Step 2: Run** `npm run build && npm test` — expect the light-only test to FAIL.
- [ ] **Step 3: Implement.** Delete `themeScript`, set `<html lang="en">` with no `data-theme`; delete `ThemeToggle` and `Portrait.loadTheme` dark branch; `theme-color` `#FAF6EF`; add `src/styles/theme.css` with the tokens above and link it from `__root.tsx`; strip dark rules from enhancement CSS so the existing page renders light.
- [ ] **Step 4: Run** `npm run check && npm test && npm run test:browser` — all PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: drop dark mode and add warm light theme"`

### Task 2: Case-study content model with English fallback

**Files:**
- Modify: `content/site.json`, `content/schema.json`, `scripts/validate.mjs`, `src/lib/site.ts`, `src/lib/i18n.ts`
- Test: `tests/content.test.mjs`

**Interfaces:**
- Produces (in `src/lib/site.ts`):
  - `type Palette = { accent: string; accent2: string; accent3: string; ink?: string }`
  - `type FlowNode = { id: string; label: string; tone: 'accent'|'accent2'|'accent3'|'ink' }`
  - `type Diagram = { nodes: FlowNode[]; edges: [string, string][] }`
  - `type BuiltGroup = { title: Localized; items: Localized[] }`
  - `Project` gains optional `featured?: boolean; palette?: Palette; oneLiner?: Localized; problem?: Localized; built?: BuiltGroup[]; diagram?: Diagram; stack?: string[]; period?: string; experienceIndex?: number`
  - `localized(value: Localized, lang: Lang): string` — `value[locales.indexOf(lang)] || value[0]`
  - `featuredProjects: Project[]` (in `site.json` order), `sideProjects: Project[]`

- [ ] **Step 1: Write failing tests** in `content.test.mjs`:
  - `test('featured projects are Teazzi then MapTrack')`: `assert.deepEqual(original.projects.filter(p=>p.featured).map(p=>p.slug),['teazzi','maptrack'])`.
  - `test('Teazzi copy never claims BCA is live')`: `assert.doesNotMatch(JSON.stringify(teazzi),/BCA|\blive\b/i)` and `assert.match(JSON.stringify(teazzi),/QRIS checkout/)`. Also assert `original.copy.en.introTwo` no longer contains `BCA`.
  - Validation cases appended to the existing table: `[s=>s.projects[0].diagram={nodes:[{id:'a',label:'A',tone:'accent'}],edges:[['a','zz']]},/diagram.edges/]`, `[s=>s.projects[0].palette={accent:'blue'},/palette.accent/]` (hex required), `[s=>s.projects[0].oneLiner=[],/oneLiner/]` (non-empty).
  - `test('English-only fields fall back')`: build fixture project with `oneLiner:['Hi']`, `validate` does not throw.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement data.** Add `teazzi` (featured, `companyId: "zeroone"`, `period` from experience[0], palette `{accent:"#203D96",accent2:"#C78E39",accent3:"#79B64C"}`, content from spec "Teazzi" section verbatim, diagram nodes `customer:"Customer · QR"`, `api:"Go API"`, `moka:"Moka POS"`, `wa:"WhatsApp"`, edges customer→api, api→moka, api→wa) and `maptrack` (featured, palette builder's choice distinct from Teazzi, content from `experience[1]` summary/highlights/stack, no diagram) at the front of `projects`. Give the three side projects a palette each. Update `introTwo` (all locales) to "QRIS checkout" wording.
- [ ] **Step 4: Implement validation + types:** hex regex `/^#[0-9a-f]{6}$/i` for palette; diagram edges must reference node ids; localized case-study fields are non-empty arrays of 1–3 strings. Add `localized`, `featuredProjects`, `sideProjects`.
- [ ] **Step 5: Run** `npm run check && npm test` — PASS.
- [ ] **Step 6: Commit** `git commit -m "feat: add case study content for Teazzi and MapTrack"`

### Task 3: Detail page template `/work/$slug`

**Files:**
- Modify: `src/routes/work/$slug.tsx`, `src/components/ArticleShell.tsx` (light styles)
- Create: `src/components/slides/FlowDiagram.tsx`
- Test: `tests/content.test.mjs`

**Interfaces:**
- Consumes: Task 2 types, `localized`.
- Produces: `FlowDiagram({ diagram, palette }: { diagram: Diagram; palette: Palette }): JSX.Element` — inline SVG, nodes laid out left→right by topological order, branch nodes stacked above; `role="img"` with `aria-label` listing node labels in order. Detail root element `<article data-work-hero={slug}>` with `<h1 id="work-title" tabIndex={-1}>` (Task 6 focuses it).

- [ ] **Step 1: Write failing test** `test('Teazzi detail is prerendered with sections and diagram')`: read `dist/client/work/teazzi/index.html`; assert it includes `Teazzi`, `QRIS checkout`, each `built` group title, `role="img"`, and `style` containing `#203D96`. For `maptrack/index.html` assert no `role="img"`.
- [ ] **Step 2: Run** `npm run build && npm test` — FAIL.
- [ ] **Step 3: Implement** template sections in order: kicker (`company · period`), `<h1>`, one-liner, Problem, built groups (`<h2>` + `<ul>`), diagram (if any), Stack chips, back link `<a href="/#work-<slug>">`. Projects without case-study fields fall back to existing `body`/`contributions` rendering. Palette goes to `style={{'--accent':…}}` on `<article>`.
- [ ] **Step 4: Run** `npm run check && npm test` — PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: add case study detail template"`

### Task 4: Static slide deck on the homepage (no motion yet)

**Files:**
- Create: `src/components/slides/SlideDeck.tsx`, `IntroSlide.tsx`, `ProjectSlide.tsx`, `ExperienceSlide.tsx`, `SideProjectsSlide.tsx`, `WritingSlide.tsx`, `ContactSlide.tsx`
- Modify: `src/routes/index.tsx` (render `SlideDeck`; keep head/meta/entrance), remove now-unused home components (`Hero`, `Sections`, `ColumnMeasure`, `Customizer` + `customizer-morph.ts` if nothing else imports them); keep `Writing.tsx` book dialog inside `WritingSlide`.
- Test: `tests/content.test.mjs`, `tests/browser/portfolio.spec.js`

**Interfaces:**
- Consumes: `featuredProjects`, `sideProjects`, `site.experience`, `localized`, `usePortfolio().lang`.
- Produces: every slide is `<section className="slide" id={id} data-slide aria-labelledby=…>`; ids in order `intro`, `work-teazzi`, `work-maptrack`, `experience`, `side-projects`, `writing`, `contact`. `ProjectSlide({ project }: { project: Project })` renders an `<a href="/work/<slug>/" data-zoom-source={slug}>` wrapping the card. Side-project cards use the same `data-zoom-source`.

- [ ] **Step 1: Write failing test** `test('homepage prerenders slides in order')`: collect `id="…"` of `data-slide` sections from `dist/client/index.html`, `assert.deepEqual(ids,['intro','work-teazzi','work-maptrack','experience','side-projects','writing','contact'])`; assert every `experience[].role` + `period` appears; assert `href="/work/teazzi/"` exists. Update `portfolio.spec.js` selectors that referenced removed sections, keeping the JS-disabled test.
- [ ] **Step 2: Run** `npm run build && npm test` — FAIL.
- [ ] **Step 3: Implement** slides as full-viewport (`min-height: 100svh`) blocks styled per the B mockup (`.superpowers/brainstorm/*/content/warna-teazzi.html`, option B): cream bg, kicker, large title, one-liner, palette-colored diagram/chips, "View detail →". Experience slide: vertical timeline of all 5 entries (role, company, period, stack chips) + links to CV and LinkedIn. Contact keeps email + socials. Add CSS `scroll-snap-type: y proximity` on the deck as no-JS baseline.
- [ ] **Step 4: Run** `npm run check && npm test && npm run test:browser` — PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: rebuild homepage as slide deck"`

### Task 5: Slide motion with GSAP ScrollTrigger

**Files:**
- Create: `src/components/slides/useDeckMotion.ts`
- Modify: `package.json` (add `gsap`, `@gsap/react`), `SlideDeck.tsx`
- Test: `tests/browser/slides.spec.js` (new)

**Interfaces:**
- Produces: `useDeckMotion(deck: RefObject<HTMLElement>): void` — per slide, a scrubbed timeline: content enters (y 40→0, opacity 0→1) as the slide comes in and recedes (scale 1→0.94, opacity →0.4) as it leaves; ScrollTrigger snap to nearest slide start with short duration; does nothing when `matchMedia('(prefers-reduced-motion: reduce)')` matches. Adds `data-motion="on"` on the deck when active.

- [ ] **Step 1: Write failing tests** in `slides.spec.js`:
  - `'deck turns motion on and scroll stays free'`: load `/`, expect `[data-motion="on"]`; `page.mouse.wheel(0,200)` then after 50ms `scrollY > 0` (wheel not swallowed).
  - `'keyboard moves through slides'`: press `PageDown` ×6, expect `#contact` in viewport.
  - `'reduced motion disables deck motion'`: `page.emulateMedia({reducedMotion:'reduce'})`, expect `[data-motion="on"]` count 0 and every `[data-slide] h2, [data-slide] h1` visible with opacity 1.
- [ ] **Step 2: Run** `npx playwright test tests/browser/slides.spec.js` — FAIL.
- [ ] **Step 3: Install** `npm i gsap @gsap/react`, **implement** `useDeckMotion` with `useGSAP` scoped to the deck; register ScrollTrigger inside the hook (client only).
- [ ] **Step 4: Run** `npm run check && npm run test:browser` — PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: add scroll-driven slide motion"`

### Task 6: Zoom from slide into detail

**Files:**
- Create: `src/components/slides/useZoomNavigate.ts`
- Modify: `ProjectSlide.tsx`, `SideProjectsSlide.tsx`, `src/routes/work/$slug.tsx`, `src/routes/index.tsx` (restore scroll to hash)
- Test: `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: `data-zoom-source`, detail `#work-title`, `data-work-hero`.
- Produces: `useZoomNavigate(): (event: React.MouseEvent<HTMLAnchorElement>, slug: string) => void` — skips (lets the link work normally) on modifier keys, middle click, or reduced motion; otherwise `preventDefault`, clones the card's rect into a fixed overlay with the project `--accent` palette, tweens it to full viewport (~450ms), then `router.navigate({ to: '/work/$slug', params: { slug } })`; detail fades its content in from that overlay color and removes the overlay. On detail mount, focus `#work-title`. Back link and browser Back restore `/#work-<slug>`.

- [ ] **Step 1: Write failing tests:**
  - `'clicking a project slide zooms into its detail'`: click `[data-zoom-source="teazzi"]`, expect URL `/work/teazzi/`, `#work-title` focused, no `.zoom-overlay` after 1s.
  - `'back returns to the same slide'`: after the above, `page.goBack()`, expect `#work-teazzi` in viewport.
  - `'reduced motion navigates without overlay'`: reduced motion, click, expect `.zoom-overlay` count 0 at any poll and URL `/work/teazzi/`.
  - `'cmd-click keeps native behaviour'`: `click({modifiers:['Meta']})` → current URL unchanged.
- [ ] **Step 2: Run** `npx playwright test tests/browser/slides.spec.js` — FAIL.
- [ ] **Step 3: Implement** `useZoomNavigate` and wire it; overlay removal also on route error/timeout (1500ms safety) so it never sticks.
- [ ] **Step 4: Run** `npm run check && npm run test:browser` — PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: zoom from slide into project detail"`

### Task 7: Restyle remaining routes, mobile pass, final check

**Files:**
- Modify: `src/routes/writing/index.tsx`, `src/routes/writing/$slug.tsx`, `src/routes/credits.tsx`, `src/components/NotFound.tsx`, `src/components/ArticleShell.tsx`, `docs/customization.md` (new fields, theme removed), `docs/motion-guidelines.md` (GSAP rules)
- Test: `tests/browser/slides.spec.js`

- [ ] **Step 1: Write failing tests:** `'phone layout: slides fit and detail scrolls'` at viewport 390×844: for each `[data-slide]`, its title's bounding box is inside the viewport width (no horizontal overflow: `document.documentElement.scrollWidth <= 390`); on `/work/teazzi/` scroll to bottom and expect the Stack chips visible. `'other pages use the light theme'`: on `/writing/`, `/credits/`, `/does-not-exist`, computed `body` background is `rgb(250, 246, 239)`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** light styles on those routes via `theme.css` tokens; fix mobile slide spacing; update docs.
- [ ] **Step 4: Run** `npm run check && npm test && npm run test:browser && npm run screenshots` — PASS; review screenshots.
- [ ] **Step 5: Commit** `git commit -m "style: bring remaining pages to the slide theme"`
