# Anonymized flow previews for the Zero One and MapTrack slides

## Intent
The two work slides currently show working replicas of the real client apps: the Teazzi customer app and back office (`BrewlyDemo.tsx` and `brewly/*`), and a MapTrack replica styled "matching the real app" with realistic asset, person and site data (`MapTrackMockup.tsx`). Ashandi worries this could leak client data or breach a contract and hurt them later. Visitors should still understand **what they built and with what**, without seeing what the real apps look like and without the client names.

## Goals
- Replace both slide previews with a **system-flow diagram** (style C): skeleton screens in boxes, connected left to right, each box with a one-line caption of what they built and tech chips. A coloured dot travels along the links.
- Use the same diagram in the story dialogs and detail-page story sections that show a visual today. The story's own box is highlighted.
- Anonymize the client app name: **Teazzi → Brewly** everywhere, including copy, slug, URL, code identifiers, CSS, tests, scripts and the tracked CV files in `output/`. The file renames are already staged.
- Anonymize the client company: **Sampoerna → "an enterprise client" / "klien enterprise"** everywhere (en/id, adjusted for grammar: "an enterprise client's apps", "aplikasi milik klien enterprise").
- Say the name is a stand-in: a small note **"Client name changed for confidentiality" / "Nama klien disamarkan"** on the Brewly slide and the Brewly detail page.
- Give Brewly its own colours instead of the client's brand tokens (see Palette).
- Regenerate the downloadable CV PDF (`public/assets/documents/Ashandi_Leonadi_CV_2026.pdf`) so it carries the new names too.

## Non-goals
- **Kept as they are:** Zero One Group (employer), MapTrack (named as the company they freelanced for, with logo and link), Moka POS (a public product, not the client), and the impact numbers ("8 outlets, 500+ orders a day", team of four).
- The side-project mockups (Shopbot, Expense, Stoqu) are unchanged.
- No new interactivity. The diagram has no controls.
- The public GitHub repo, its git history, the old `docs/superpowers/` files and old Vercel deployments. Ashandi will make the repo private themselves; nothing here touches GitHub or Vercel.
- The site-wide accents in `theme.css` stay; only the Brewly project palette changes.

## Anti-goals
- **Anything that resembles a real client screen.** This includes real layouts, brand colours from the client app, real menu items, real names, places or IDs.
- **Leaving the old names in the built site or in shipped assets.** That includes code identifiers that end up in the HTML or CSS, such as `mockup-teazzi`.
- **Inventing facts.** Captions only restate what `site.json` already says they built.

## Approaches
1. **One preview component driven by data in `site.json`** (picked). The existing `diagram` data gains per-node skeleton kind, caption and stack chips. Its benefits: captions stay localized like all other copy, stories reference a node to highlight, and other projects can adopt the diagram later. The trade-off is a generic layout rule instead of hand-placed boxes.
2. Two hand-built components, one per project: exact placement, but duplicated code and captions stuck in code.
3. Extend the existing SVG `FlowDiagram`: SVG is poor at skeleton screens, chips and wrapping text inside a responsive card.

## Design

### Data (`content/site.json`, `src/lib/site.ts`)
`FlowNode` gains optional fields:
- `screen`: `'phone' | 'browser' | 'map' | 'pdf' | 'pos' | 'icon'`. This picks the skeleton drawing.
- `caption: Localized`: one line in en and id.
- `stack: string[]`: chips.
- `badge?: string`: for example `OFFLINE`.
- `preview?: false`: the node stays in the detail-page diagram but is hidden from the preview.

`Story.visual` changes meaning from "mockup key" to **the id of a node in the project's diagram to highlight**. A story with `visual` shows the project's flow preview with that node highlighted.

**Brewly diagram:**
- Nodes:
  - `customer` (phone): WhatsApp OTP login, menu, QRIS payment, live tracking. Chips: React 19, TanStack.
  - `api` (icon): queues with retry, order-status callbacks. Chips: Go · Echo, Postgres, RabbitMQ, Redis.
  - `moka` (pos): outlet cashier. Chip: Moka POS.
  - `backoffice` (browser): orders, vouchers, loyalty tiers. Chip: TanStack.
  - `wa`: WhatsApp notifications. Kept with `preview: false`.
- Edges: customer→api, api→moka, api→backoffice, api→wa.

**MapTrack diagram (new):**
- Nodes:
  - `field` (phone, badge OFFLINE): forms and inspections without signal. Chips: Next.js, TanStack DB.
  - `sync` (icon): syncs when back online. Chips: Supabase, TypeScript.
  - `map` (map): marker collision handling, layered filters, detail drawer.
  - `report` (pdf): custom form definitions → print-ready reports. Chip: OpenAI.
- Edges: field→sync, sync→map, sync→report.

**Story visuals:**
- Brewly: the `teazzi` story highlights `customer`, and the `moka` story highlights `moka`.
- MapTrack: the `map` story highlights `map`.

### Palette (my call)
Brewly's `palette` in `site.json` becomes deep teal `#1E5A52` (accent, card background), apricot `#E9A15B` (accent2, takes dark text) and terracotta `#B4532F` (accent3, takes white text). Contrast checked with `scripts/contrast.mjs`: teal on the card ink `#F4EDE1` 6.8:1, `#231F20` on apricot 7.5:1, white on terracotta 5.0:1. The builder may nudge shades if a real screen looks off, as long as these pairs stay at or above 4.5:1.

### View
- A new `FlowPreview` component, placed with the mockups, renders `project.diagram` filtered to preview nodes.
- Columns follow the same longest-path depth rule as `FlowDiagram`. Same-depth nodes stack. Link elements sit between columns.
- Skeletons are plain grey blocks with the existing shimmer idea, inside the card's palette. There is no text inside the screens.
- `slideMockupFor` returns `FlowPreview` for both featured projects. `isInteractiveMockup` becomes false for them, so their cards become one big link again like the other projects.
- `StoryDialog` and `StorySections` render `FlowPreview` with `highlight={story.visual}` instead of looking up a mockup by key.
- **Motion:** the travelling dot and shimmer run only on the active card of the paged deck, and only under `prefers-reduced-motion: no-preference`. This matches the rule at the top of `mockups.css`. The static state shows the full diagram.
- **Accessibility:** the preview is decorative wherever it is `aria-hidden` today. On the slide it gets a short accessible label listing the boxes in order, the way `FlowDiagram` does.

### Removals
- `BrewlyDemo.tsx`, `BrewlyMockup.tsx`, `brewly/*`, `brewly.css`, `MapTrackMockup.tsx`.
- Their rules in `mockups.css` (`.mockup-teazzi`, `.tz-*`, `.mockup-maptrack`, `.mt-*`), and the import in `__root.tsx`. Any `.tz-*` rule still used by shared code moves to a neutral name.

### Copy
- Every "Teazzi" becomes "Brewly", in en and id. This covers the project title, descriptions, stories, intro text, experience text and the CV in `output/`.
- The slug `teazzi` becomes `brewly`, so the URLs change to `/work/brewly/` and `#work-brewly`. The story id `teazzi` becomes `brewly`.
- Every "Sampoerna" becomes "an enterprise client" / "klien enterprise". The story id `sampoerna` becomes `security`.
- The confidentiality note sits near the Brewly title on the slide and the detail page, small and muted, in en and id.
- Tests, `scripts/validate.mjs` and `scripts/screenshots.mjs` follow the new slug and names.
- A content test asserts that the built `dist/` contains neither "Teazzi" nor "Sampoerna", in any case.

### CV PDF (my call)
`output/cv.html` is the source of the downloadable PDF (A4 via its `@page` rule). After its copy is updated, the builder prints it to `public/assets/documents/Ashandi_Leonadi_CV_2026.pdf` with Playwright's Chromium (`page.pdf`, `preferCSSPageSize: true`, backgrounds on) and compares the page count and layout with the old PDF by eye. A test extracts the PDF's text (with `pdftotext` when available, otherwise skipped with a message) and asserts neither old name appears.

### Story likes (my call)
Likes in Neon are keyed `"<slug>:<story id>"` (`src/lib/storySocial.ts`). The plan includes a one-off SQL statement that renames `teazzi:*` keys to `brewly:*`, `brewly:teazzi` to `brewly:brewly` and `brewly:sampoerna` to `brewly:security`, so no counts reset and no old names stay in the database. Ashandi runs it against production if the Neon connection isn't available to the builder.

## Left to the builder
- Exact sizes, spacing and how the diagram scales down on narrow cards. It must fit the existing tile at every breakpoint the current demo fits.
- Skeleton drawing details per `screen` kind.
- Dot colours, taken from the project palette.
