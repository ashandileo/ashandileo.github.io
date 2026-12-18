# Anonymized Flow Previews Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the client-replica demos on the Zero One and MapTrack slides with data-driven system-flow previews built from skeleton boxes, and remove every trace of "Teazzi" and "Sampoerna" from the shipped site and CV.

**Architecture:**
- **Data.** Each project's existing `diagram` in `content/site.json` gains per-node fields: skeleton kind, caption, stack chips, badge and a preview flag.
- **Rendering.** A new `FlowPreview` component renders that data on the slide, in story dialogs and in detail-page story sections. A story's `visual` now names the node to highlight.
- **Layout.** A pure helper in `src/lib/flow.ts` computes columns. `FlowPreview` and the existing SVG `FlowDiagram` both use it.
- **Copy.** The client app is renamed to Brewly in copy, slug, tests and the CV. The client company becomes "an enterprise client".

**Tech Stack:** React 19, TanStack Start (static prerender), Vite, plain CSS, `node --test`, Playwright. Node is v26.7.0, so `.ts` files can be imported from `.mjs` tests through type stripping.

**Spec:** `docs/superpowers/specs/2026-12-18-anonymized-flow-previews-design.md`

## Global Constraints

- **Names.** No "Teazzi" or "Sampoerna" (case-insensitive) may remain in `content/`, `src/`, `scripts/`, `public/`, `output/`, the built `dist/client`, or the text of `public/assets/documents/Ashandi_Leonadi_CV_2026.pdf`.
- **Kept names.** Zero One Group, MapTrack (with its logo and link), Moka POS and the numbers "8 outlets / 500+ orders a day / team of four" stay as they are.
- **Brewly palette.** `{ "accent": "#1E5A52", "accent2": "#E9A15B", "accent3": "#B4532F" }`. Each pair must stay at or above 4.5:1: accent on `#F4EDE1`, `#231F20` on accent2, and white on accent3.
- **Client company.** "an enterprise client" in English and "klien enterprise" in Indonesian.
- **Confidentiality note.** Copy key `clientRenamed`: en "Client name changed for confidentiality.", id "Nama klien disamarkan."
- **New ids.** Slug `teazzi` becomes `brewly`. Story id `teazzi` becomes `brewly`, and `sampoerna` becomes `security`.
- **Motion.** Animation runs only under `@media (prefers-reduced-motion: no-preference)` and on `.deck[data-deck="paged"] [data-active]`, following the convention at the top of `src/styles/mockups.css`.
- **No client look.** Skeleton screens contain no text, no real names and no client brand colours.
- **Commits.** Single-line conventional messages with no `Co-Authored-By` trailer. Never commit `.env*`.
- **Hands off.** Nothing touches GitHub settings, Vercel or production data without Ashandi's explicit yes in the conversation.

## Review Focus

1. **Small or short screens.** At 1440×900, 1280×720, 1024×640 and 820×1180, every flow box stays inside the slide's visual tile and is not clipped. Test in Task 2.
2. **Reduced motion.** With reduced motion on, no element in a flow preview animates (the shimmer and the travelling dot are both still). Test in Task 2.
3. **Detail page.** The detail page has no `--card` variable, so the preview must paint its own panel and stay readable instead of sitting transparent on the cream page. Test in Task 2.
4. **Indonesian visitors.** A visitor on an `id-ID` browser sees Indonesian captions. Test in Task 2.
5. **Likes after the rename.** The renamed stories must ask for likes under `brewly:brewly` and `brewly:security`. Otherwise the database migration in Task 5 moves likes to keys that nothing reads. Test in Task 3.

---

## Starting state

- **Staged renames.** `TeazziDemo.tsx → BrewlyDemo.tsx`, `teazzi/* → brewly/*` and `teazzi.css → brewly.css` are staged with no content changes, so `npm run typecheck` and `npm run build` fail before Task 1. Task 2 deletes these files, which ends that breakage.
- **What to run per task.** Task 1 runs only `npm test` (non-build tests) and `node scripts/validate.mjs`. From Task 2 on, run everything.
- **Stale `dist/`.** It is untracked and out of date. Rebuild it before trusting any `dist` test.

### Task 1: Flow data model, validation and layout helper

**Files:**
- Create: `src/lib/flow.ts`, `tests/flow.test.mjs`
- Modify: `src/lib/site.ts`, `scripts/validate.mjs` (lines 100-139), `src/components/slides/FlowDiagram.tsx`, `content/site.json`, `tests/content.test.mjs`

**Interfaces:**
- Produces, in `src/lib/site.ts`:
  - `export type FlowScreen = 'phone' | 'browser' | 'map' | 'pdf' | 'pos' | 'icon'`
  - `FlowNode` becomes `{ id: string; label: string; tone: 'accent'|'accent2'|'accent3'|'ink'; screen?: FlowScreen; caption?: Localized; stack?: string[]; badge?: string; preview?: false }`
  - The doc comment on `Story.visual` changes to "id of a node in the project's diagram, highlighted in the story's flow preview".
- Produces, in `src/lib/flow.ts` (type-only imports from `./site`, so Node can strip them):
  - `export function flowDepths(diagram: Diagram): Map<string, number>`: the longest-path depth already used inside `FlowDiagram`.
  - `export type FlowColumn = { nodes: FlowNode[]; links: [string, string][] }`
  - `export function previewColumns(diagram: Diagram): FlowColumn[]`:
    - Drops nodes with `preview === false` and the edges that touch them.
    - Groups the remaining nodes by depth on that reduced graph, keeping document order within a column.
    - `links` holds the edges that enter this column from the previous one.

- [ ] **Step 1: Write the failing tests**

`tests/flow.test.mjs` imports from `../src/lib/flow.ts` and uses this fixture, which mirrors the Brewly diagram:

```js
const d = { nodes: [
  { id:'customer', label:'Customer app', tone:'accent', screen:'phone', caption:['a','b'] },
  { id:'api', label:'Go API', tone:'ink', screen:'icon', caption:['a','b'] },
  { id:'moka', label:'Moka POS', tone:'accent2', screen:'pos', caption:['a','b'] },
  { id:'backoffice', label:'Back office', tone:'accent3', screen:'browser', caption:['a','b'] },
  { id:'wa', label:'WhatsApp', tone:'accent3', preview:false } ],
  edges: [['customer','api'],['api','moka'],['api','backoffice'],['api','wa']] };
```

- `previewColumns groups by depth and hides preview:false nodes`:
  - `cols.map(c => c.nodes.map(n => n.id))` deep-equals `[['customer'],['api'],['moka','backoffice']]`.
  - `cols[2].links` deep-equals `[['api','moka'],['api','backoffice']]`.
  - `cols[0].links` deep-equals `[]`.
- `flowDepths uses the longest path`: for edges `a→b, b→c, a→c`, the depth of `c` is 2.

In `tests/content.test.mjs`, add rows to the validator-error table (lines 47-75), each with a mutation on the first project that has a diagram:

| Mutation | Expected error |
|---|---|
| node `screen:'tv'` | `/diagram\.nodes\[0\]\.screen/` |
| previewed node without `caption` | `/diagram\.nodes\[0\]\.caption/` |
| `stack:[1]` | `/diagram\.nodes\[0\]\.stack/` |
| `preview:true` | `/diagram\.nodes\[0\]\.preview/` |
| story `visual` naming a node that has `preview:false` | `/stories\[\d+\]\.visual/` |

The existing `visual:'nope'` row stays as it is.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `node --test tests/flow.test.mjs tests/content.test.mjs`

Expected: `flow.test.mjs` fails with a module-not-found error, and the new validator rows fail. The dist-dependent tests already fail or skip because of the stale `dist/`. Ignore those for now.

- [ ] **Step 3: Implement**

`src/lib/site.ts`:
- Add the types listed under Interfaces.

`src/lib/flow.ts`:
- Write `flowDepths` and `previewColumns`.

`FlowDiagram.tsx`:
- Use `flowDepths` instead of its inline loop. It keeps rendering every node, including `preview:false` ones.

`validate.mjs`:
- Replace the `visuals` list with this rule: `story.visual` must equal the `id` of a node in the same project's `diagram` whose `preview !== false`. Error: `must be the id of a previewed node in this project's diagram`.
- Validate the new node fields:
  - `screen` must be in the `FlowScreen` list.
  - Every node with `preview !== false` needs `screen` and a localized `caption`.
  - `stack` must be an array of non-empty strings.
  - `badge` must be a non-empty string.
  - `preview`, if present, must be exactly `false`.

`content/site.json`, `projects[0]` (still slug `teazzi` in this task):

- `diagram.nodes`. `customer`'s label changes from "Customer · QR" to "Customer app".

| id | label | tone | screen | caption en / id | stack |
|---|---|---|---|---|---|
| customer | Customer app | accent | phone | "WhatsApp OTP login, menu, QRIS payment, live order tracking" / "Login OTP WhatsApp, menu, bayar QRIS, lacak pesanan langsung" | React 19, TanStack |
| api | Go API | ink | icon | "Queues with retry and order-status callbacks" / "Antrean dengan retry dan callback status pesanan" | Go · Echo, Postgres, RabbitMQ, Redis |
| moka | Moka POS | accent2 | pos | "Every paid order lands at the outlet cashier" / "Setiap pesanan yang dibayar masuk ke kasir outlet" | Moka POS |
| backoffice | Back office | accent3 | browser | "Orders, vouchers and loyalty tiers" / "Pesanan, voucher, dan tier loyalty" | TanStack |
| wa | WhatsApp | accent3 | — | — (`preview: false`) | — |

- `diagram.edges`: `customer→api`, `api→moka`, `api→backoffice`, `api→wa`.
- Story `visual`: the `teazzi` story becomes `"customer"`, and the `moka` story becomes `"moka"`.

`content/site.json`, `projects[1]` (MapTrack), new `diagram`:

| id | label | tone | screen | badge | caption en / id | stack |
|---|---|---|---|---|---|---|
| field | Field app | accent3 | phone | OFFLINE | "Forms and inspections without signal" / "Form dan inspeksi tanpa sinyal" | Next.js, TanStack DB |
| sync | Offline sync | accent | icon | — | "Syncs on its own once signal returns" / "Sinkron otomatis saat sinyal kembali" | Supabase, TypeScript |
| map | Asset map | accent3 | map | — | "Marker collision handling, layered filters, detail drawer" / "Penanganan marker bertumpuk, filter berlapis, detail drawer" | — |
| report | PDF reports | accent2 | pdf | — | "Custom forms into print-ready reports" / "Form kustom jadi laporan siap cetak" | OpenAI |

- `diagram.edges`: `field→sync`, `sync→map`, `sync→report`.
- The `map` story's `visual` becomes `"map"`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `node --test tests/flow.test.mjs && node scripts/validate.mjs && node --test tests/content.test.mjs`

Expected:
- `flow.test.mjs` passes.
- `validate.mjs` prints "Content is valid."
- In `content.test.mjs`, every test that does not need `dist` passes.

- [ ] **Step 5: Commit**

```bash
git add src/lib/flow.ts tests/flow.test.mjs
git commit -m "feat: describe flow preview nodes in site content" -- src/lib/flow.ts src/lib/site.ts src/components/slides/FlowDiagram.tsx scripts/validate.mjs content/site.json tests/flow.test.mjs tests/content.test.mjs
```

The `--` path list keeps the staged renames out of this commit. A bare `git commit` would include them.

### Task 2: FlowPreview replaces the client-replica demos

**Files:**
- Create: `src/components/slides/mockups/FlowPreview.tsx`, `src/styles/flow.css`
- Delete: `src/components/slides/mockups/BrewlyDemo.tsx`, `BrewlyMockup.tsx`, `brewly/` (all four files), `MapTrackMockup.tsx`, `src/styles/brewly.css`
- Modify:
  - `src/components/slides/mockups/index.ts`
  - `src/components/slides/ProjectSlide.tsx`
  - `src/components/slides/StoryDialog.tsx` (lines 67-68, 116)
  - `src/components/StorySections.tsx`
  - `src/routes/__root.tsx` (lines 8 and 25): import `flow.css` instead of `teazzi.css`
  - `src/styles/mockups.css`: remove `.m-tabs`, `.is-on`, every `.tz-*` rule, every `.mockup-maptrack` and `.mt-*` rule, their motion rules (l.273-287) and keyframes (l.300-315). Keep the cover-link rules at l.112-120 and l.243, which are shared.
  - `src/components/slides/SkillArt.tsx:4`: drop "(Teazzi accents)" from the comment
  - `tests/content.test.mjs`, `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: `previewColumns`, `FlowColumn` (Task 1); `Diagram`, `FlowNode` (`site.ts`); `usePortfolioLang()` (`src/components/home/PortfolioContext.tsx`, safe outside the provider); `localized(value, lang)` (`site.ts`).
- Produces: `export function FlowPreview({ diagram, highlight }: { diagram: Diagram; highlight?: string })`. The markup that tests and CSS rely on:
  - The root is `<div class="mockup flow-preview" role="img" aria-label="Flow: <label>, then <label>…">`. Labels come from the previewed nodes in column order.
  - Each column is a `.flow-col`. Before each column after the first comes a `.flow-links` holding one `.flow-link` per entry in that column's `links`.
  - Each node is `.flow-node[data-node=<id>]`, plus `data-highlight` when `id === highlight`. It contains:
    - `.flow-screen[data-screen=<kind>]`, made only of empty skeleton blocks
    - an optional `.flow-badge`
    - `.flow-label`
    - `.flow-caption`
    - `ul.flow-stack > li`, one per chip
- `index.ts` exports `mockupFor` (with `registry` limited to `shopbot-assistant`, `expense-tracker` and `stoqu-inamawangi`) and `PhoneFrame`. `slideMockupFor`, `isInteractiveMockup` and `demos` are removed.

- [ ] **Step 1: Write the failing tests**

`tests/content.test.mjs`:
- In the registry test (l.154-163), the expected keys become `['expense-tracker','shopbot-assistant','stoqu-inamawangi']`.
- On the maptrack detail page (l.111-112), the assertion becomes "contains `role=\"img\"`", because MapTrack now has a diagram.

`tests/browser/slides.spec.js`: delete the demo tests at l.504-602 and l.700-730, and the `noPhone` helper if nothing else uses it. Add or rewrite the following.

- `work slides show flow previews, not app replicas`:
  - `#work-teazzi .project-visual .flow-preview .flow-node` has count 4, and `#work-maptrack` also has 4.
  - `#work-maptrack .flow-badge` has text `OFFLINE`.
  - `.tz-demo, .mt-menu, .mockup-maptrack` has count 0 on the page.
  - The `aria-label` of `#work-teazzi .flow-preview` is `Flow: Customer app, then Go API, then Moka POS, then Back office`.
- `the whole work card is a link`: clicking the centre of `#work-maptrack .project-visual` lands on `/work/maptrack/`.
- Rewrite the tile-bounds test (l.604-623) to check every `#work-teazzi .flow-node` and every `#work-maptrack .flow-node` against the `.project-visual` box, at 1440×900, 1280×720, 1024×640 and 820×1180. Allow 1px tolerance.
- Keep the reduced-motion test (l.625-632) as it is. It must still find more than 0 `.mockup *` elements, with `animationName === 'none'`.
- `flow captions follow the language`: a `browser.newContext({ locale: 'id-ID' })` page shows `#work-maptrack .flow-caption` containing "Form dan inspeksi tanpa sinyal". Use the same pattern as the test at l.354.
- Rewrite l.784-797 as `story visuals highlight their node and paint their own panel`:
  1. Open the maptrack `map` story dialog. Its `.story-dialog-visual .flow-node[data-highlight]` has `data-node="map"`, and the visual contains no focusable element.
  2. On `/work/maptrack/#map`, `.story-section-visual .flow-preview` has a computed `background-color` that is not `rgba(0, 0, 0, 0)`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run build`. Expected: the build fails on the broken `Teazzi*` imports. That is the starting state.

- [ ] **Step 3: Implement**

`FlowPreview.tsx`:
- Use the markup listed under Interfaces.
- `localized(node.caption, lang)` supplies the caption.

`flow.css`:
- **Container.** `.flow-preview` is a `container-type: inline-size` box sized in `cqw`, so it fits the tile at every size the old demo did. Ignore the tile's `--mock-scale` in the same way brewly.css:4 did for the demo.
- **Panel colours.** The panel is `background: var(--card, var(--accent))` with text `var(--card-ink, #F4EDE1)`, so the detail page gets its own panel.
- **Skeletons.** Grey blocks per `data-screen`:
  - `phone` and `browser` follow the approved draft (`.superpowers/brainstorm/*/content/flow-both.html`)
  - `map`: a grey field with neutral pins
  - `pdf`: a small page with bars
  - `pos`: a terminal block
  - `icon`: three stacked bars
- **Dashed and highlighted nodes.** Nodes have dashed borders. `[data-highlight]` gets a solid border and a glow ring.
- **Motion.** Only on the active paged card, and only under reduced-motion no-preference:
  - a shimmer on the skeleton blocks
  - a dot along each `.flow-link::after`, staggered per link and coloured from `--accent-2`

Wiring:
- **`ProjectSlide`**: render `project.diagram ? <FlowPreview diagram={project.diagram} /> : <Mockup />` inside the existing visual `Tile`. The card always takes the cover path (`project-card--cover`, `slide-more--cover`).
- **`StoryDialog`**: when `story.visual` is set and the project has a `diagram`, render `<FlowPreview diagram={project.diagram} highlight={story.visual} />` in the existing `aria-hidden inert` wrapper.
- **`StorySections`**: do the same, using `project`, which it already receives.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run check && npm test && npm run test:browser`

Expected: all pass on the `desktop`, `mobile` and `reduced-motion` projects. Then run `npm run screenshots` and look at `.preview/*work-teazzi*.png` and `*work-maptrack*.png`: the skeleton flow should be readable and nothing should be clipped.

- [ ] **Step 5: Commit**

```bash
git add -A src tests
git commit -m "feat: replace client app replicas with skeleton flow previews"
```

The staged deletions of the `Brewly*`/`brewly/*` files land in this commit.

### Task 3: Brewly rename, palette and confidentiality note

**Files:**
- Modify:
  - `content/site.json`
  - `src/lib/site.ts`: `Project` gains `clientRenamed?: true`
  - `src/components/slides/ProjectSlide.tsx`
  - `src/routes/work/$slug.tsx`
  - `scripts/validate.mjs`: `clientRenamed`, if present, must be `true`
  - `scripts/screenshots.mjs:28`
  - `tests/content.test.mjs`
  - `tests/browser/portfolio.spec.js`
  - `tests/browser/slides.spec.js`

**Interfaces:**
- Consumes: `copyFor(lang, key)` (`src/lib/i18n.ts:37`, which returns authored HTML); `site.copy.en[key]` on the detail page.
- Produces:
  - slug `brewly`, so the paths are `/work/brewly/` and `#work-brewly`
  - story ids `brewly` and `security`
  - copy key `clientRenamed`

- [ ] **Step 1: Write the failing tests**

`tests/content.test.mjs`:
- Change every `teazzi` slug, path and id to `brewly`. Expect `h1`/`/Brewly/`, and expect `#1E5A52` instead of `#203D96` at l.108. Rename the test at l.85 to "featured projects are Brewly then MapTrack" and the one at l.88 to "Brewly copy never claims BCA…".
- Add `no old client names in source`:
  - Walk `content/`, `src/`, `scripts/` and `public/`.
  - Skip `.pdf`, `.png`, `.jpg`, `.webp`, `.woff2` and `.ico`.
  - Assert that no file's text matches `/teazzi|sampoerna/i`.
  - Report the offending paths in the failure message.
- Add `no old client names in the built site` (skip if not built): the same walk over `dist/client`.
- Add `Brewly says its name is a stand-in` (skip if not built): `work/brewly/index.html` contains "Client name changed for confidentiality."

Browser specs:
- Change every `teazzi` to `brewly` (`#work-brewly`, `data-zoom-source="brewly"`, `/work/brewly/`, `stories('brewly')`). The `h1` is `Brewly`.
- Add `#work-brewly .project-disclosure` with text "Client name changed for confidentiality." on the default page. On an `id-ID` page the text is "Nama klien disamarkan."
- Add `renamed stories ask for likes under their new keys`:
  1. Set `page.route('**/api/story**', r => r.fulfill({ json: { likes: 0, liked: false } }))` and record every requested URL.
  2. Open the `brewly` story, then step to `security`.
  3. Assert that the recorded keys include `brewly:brewly` and `brewly:security`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`

Expected: the source-scan test fails and lists `content/site.json` and other files. The slug assertions also fail.

- [ ] **Step 3: Implement**

`content/site.json`:
- Slug `brewly`, title `Brewly`, `clientRenamed: true`, palette from Global Constraints.
- Story ids `teazzi` to `brewly` and `sampoerna` to `security`.
- Every "Teazzi" becomes "Brewly", in `copy.*.introTwo`, `description`, `oneLiner`, `body`, the stories, `experience[0]`, and `skills[0..1].context`.
- Sampoerna sentences, in en / id:
  - `stories[0].body`: "…building Brewly, and fixing security findings for an enterprise client." / "…membangun Brewly, dan memperbaiki temuan keamanan untuk klien enterprise."
  - `security` story title: "Along the way I fixed security findings for an enterprise client." / "Di sela itu saya memperbaiki temuan keamanan untuk klien enterprise."
  - `security` story body: "I fixed security findings across several apps for an enterprise client, built on Angular…" / "Saya memperbaiki temuan keamanan di beberapa aplikasi milik klien enterprise yang dibangun…". Check `long` too.
  - `experience[0].summary`: "…fixing security findings across an enterprise client's apps…" / "…di aplikasi-aplikasi milik klien enterprise…"
  - `experience[0].highlights[4]`: "…several applications for an enterprise client…" / "…beberapa aplikasi milik klien enterprise…"
  - `experience[0].highlights[5]`: "…on the enterprise client engagement…" / "…di proyek klien enterprise…"
- `copy.en.clientRenamed` and `copy.id.clientRenamed` take the values in Global Constraints.

Note placement:
- `ProjectSlide`: when `project.clientRenamed`, render `<p className="project-disclosure">` with `copyFor(lang, 'clientRenamed')` after `.slide-oneliner`.
- `$slug.tsx`: in `CaseStudy`, render the same note as the first child inside `ArticleShell`, using `site.copy.en.clientRenamed`.

Other changes:
- `screenshots.mjs:28`: change the entry to `['work-brewly', '/work/brewly/']`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run check && npm test && npm run test:browser`

Expected: everything passes, including both scan tests. The contrast tests (content.test l.121 and l.141) must pass with the new palette. If they don't, darken the failing shade and record its final hex in the commit message.

- [ ] **Step 5: Commit**

```bash
git add content src scripts tests
git commit -m "feat: rename the Zero One client app to Brewly and anonymize the client company"
```

### Task 4: CV copy and the downloadable PDF

**Files:**
- Create: `scripts/cv-pdf.mjs`
- Modify:
  - `output/cv.html` (lines 44, 51-56)
  - `output/cv-general-software-product-engineer.md` (lines 8, 15-20)
  - `public/assets/documents/Ashandi_Leonadi_CV_2026.pdf` (regenerated)
  - `package.json`: add the script `"cv:pdf": "node scripts/cv-pdf.mjs"`
  - `tests/content.test.mjs`

**Interfaces:**
- Consumes: the source-scan walk from Task 3.

- [ ] **Step 1: Write the failing tests**

- Extend the source-scan roots to include `output/`.
- Add `CV PDF never names the old client`:
  - Skip it with the message "pdftotext not installed" when `pdftotext -v` fails.
  - Otherwise, assert that `execFileSync('pdftotext', [pdf, '-'], 'utf8')` does not match `/teazzi|sampoerna/i` and does match `/Brewly/`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`

Expected: both the scan test (listing `output/…`) and the PDF test fail.

- [ ] **Step 3: Implement**

Copy edits:
- In `output/cv.html` and the `.md` file, replace the names with the same wording Task 3 used.

`scripts/cv-pdf.mjs`:
1. Launch Playwright `chromium`.
2. `page.goto(pathToFileURL('output/cv.html'))`, then wait for `networkidle`, because the Inter font loads from Google Fonts.
3. `page.pdf({ path: 'public/assets/documents/Ashandi_Leonadi_CV_2026.pdf', preferCSSPageSize: true, printBackground: true })`.

Then:
1. Save the old PDF for comparison: `git show HEAD:public/assets/documents/Ashandi_Leonadi_CV_2026.pdf > /tmp/cv-old.pdf`.
2. Run `npm run cv:pdf`.

- [ ] **Step 4: Verify**

Run: `npm test`. Expected: pass.

Run: `pdfinfo public/assets/documents/Ashandi_Leonadi_CV_2026.pdf | grep Pages`. Expected: `Pages: 2`, as before.

Run: `pdftoppm -png -r 60 /tmp/cv-old.pdf /tmp/cv-old && pdftoppm -png -r 60 public/assets/documents/Ashandi_Leonadi_CV_2026.pdf /tmp/cv-new`. Then look at both sets of page images. Expected: the same layout, with only the names changed.

- [ ] **Step 5: Commit**

```bash
git add output scripts/cv-pdf.mjs package.json public/assets/documents/Ashandi_Leonadi_CV_2026.pdf tests/content.test.mjs
git commit -m "feat: anonymize client names in the CV and regenerate its PDF"
```

### Task 5: Move story likes to the new keys (production; needs Ashandi's yes)

**Files:** none committed. The SQL lives in `/tmp/rename-likes.sql`.

**Interfaces:**
- Consumes:
  - the table `story_likes(story_key text, visitor uuid, created_at timestamptz, primary key (story_key, visitor))` from `db/schema.sql`
  - the key format `${slug}:${story.id}` (`StoryDialog.tsx:120`), checked in Task 3

- [ ] **Step 1: Write the migration to `/tmp/rename-likes.sql`**

The migration runs inside one transaction and has four parts:
1. **Audit `select`.** Count the matching rows.
2. **Insert.** For every row where `split_part(story_key, ':', 1) = 'teazzi'` or `story_key in ('brewly:teazzi','brewly:sampoerna')`, insert a copy under the key `'brewly:' || <id mapped: teazzi→brewly, sampoerna→security, else unchanged>`, keeping `visitor` and `created_at`, with `on conflict (story_key, visitor) do nothing`.
3. **Delete.** Remove the original rows that the insert copied.
4. **Verify `select`.** `select story_key, count(*) from story_likes where story_key ~* '(teazzi|sampoerna)' group by 1` must return no rows.

The whole script uses `-v ON_ERROR_STOP=1`.

- [ ] **Step 2: Stop and ask Ashandi**

Show Ashandi the SQL. Ask whether to run it now against the production branch, which `.env.local`'s `DATABASE_URL_UNPOOLED` points at, or after deploying. Don't run anything without an explicit yes.

- [ ] **Step 3: Run it (only after Ashandi's yes)**

Run: `set -a && . ./.env.local && set +a && psql "$DATABASE_URL_UNPOOLED" -v ON_ERROR_STOP=1 -f /tmp/rename-likes.sql`

Expected: the final verify query prints `(0 rows)`, and the command ends with `COMMIT`.

### Task 6: Final pass

- [ ] **Step 1:** Run `npm run check && npm test && npm run test:browser`. Expected: all green.
- [ ] **Step 2:** Run `grep -rniE 'teazzi|sampoerna' content src scripts public output dist/client`. Expected: no output.
- [ ] **Step 3:** Run `npm run screenshots` and look at the Brewly and MapTrack slides, a story dialog, and both detail pages, on desktop and mobile.
- [ ] **Step 4:** Remind Ashandi of the steps that are theirs: make the GitHub repo private, and delete old Vercel deployments that still serve the replicas.
