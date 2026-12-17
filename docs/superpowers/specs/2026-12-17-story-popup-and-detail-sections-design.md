# Story popup and story sections on the detail page

## Intent
Ashandi's work should read as a clear journey: when Ashandi joined, in what role, which projects Ashandi owned, the part played in each, and the impact. Visitors (recruiters, clients) should grasp it fast on the slide and be able to go deeper on demand. The current inline one-sentence expand feels thin, and the detail page does not tell the story at all.

## Goals
- Slide stays short: one line per story, as today.
- Clicking a story opens a popup with the fuller story, a mockup when relevant, and a "Read more →" link to the matching section on the detail page.
- The detail page for Zero One (`teazzi`) and MapTrack is split into story sections in the same order as the slide, each with text and a mockup when there is one.

## Non-goals
- No real screenshots yet: use the existing/built mockups. Data should allow swapping in a real image later.
- No changes to side-project slides or legacy detail pages.

## Anti-goals
- Inventing facts. Missing facts stay as `.......`.
- Slide, popup and detail page telling different stories.

## Approaches
- **A. One story source used by slide, popup and detail page (picked).** Extend `stories` in `content/site.json`; the flow cannot drift and gaps are filled in one place.
- B. Separate detail-page sections from slide stories: freer layout, but two sources to keep in sync, which works against a clear flow.

## Design
- **Data:** each story gains `id` (anchor slug, e.g. `teazzi`), `body` (popup text, 3–4 sentences, localized array), `long` (detail-page text, localized, may be several paragraphs), and optional `visual` (a mockup key, later an image path). `title` stays the short slide line. `detail` is replaced by `body`. Validation in `scripts/validate.mjs` and types in `src/lib/site.ts` follow.
- **Popup:** native `<dialog>` (same pattern as the Writing book dialog): story icon + title, visual, body, "Read more →" linking to `/work/<slug>/#<id>`, close button; closes on Esc, the close button and backdrop click; focus returns to the story that opened it. Clicks never trigger the card link or the deck zoom.
- **Detail page:** when a project has stories, render one `<section id={story.id}>` per story with heading, visual and `long` text. Existing "Problem" and "built" content is merged into the relevant story text; the Teazzi flow diagram and the stack list stay as a closing part after the stories. Arriving with a hash scrolls to that section.
- **Content:** rewrite the Zero One and MapTrack stories to cover join (when, as what) → projects → role → specific work → impact, from facts already in `site.json`; unknowns as `.......`.

## Left to the builder
Exact wording, which mockup goes with which story, popup styling and motion matching the slide card palette, and test updates (browser tests for open/close/link, content tests for the new fields).
