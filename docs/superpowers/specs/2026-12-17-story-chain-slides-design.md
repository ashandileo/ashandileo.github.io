# Story chain on the Zero One and MapTrack slides

## Intent
The site should read as a story. On the work slides, a visitor sees a short chain of small stories ("I joined…", "On Teazzi I…", "For Sampoerna I…") and clicks one to open its detail. Missing facts show as `.......` so Ashandi can spot and fill them.

## Goals
- The Zero One slide tells the Zero One story and covers both Teazzi and Sampoerna.
- The MapTrack slide uses the same story chain.
- Story content lives as data, so another view (mindmap, cards) can be added later without rewriting it.

## Non-goals
- No view switcher yet: only the chain view gets built now.
- No changes to the Teazzi mockup, the MapTrack interactive demo, the detail pages or the layout.

## Anti-goals
- Inventing facts. Anything not in `site.json` today becomes `.......`.

## Approaches
1. **`stories` in `content/site.json`** (picked): every content lives in one place, and future views read the same data.
2. Markdown file per project: nicer to write, but needs a parser and splits content from the rest of `site.json`.
3. (Dropped) Stories hardcoded in the component: blocks future views.

## Design
- **Data:** an optional `stories` array on each project: `[{ icon?, title: [en, id], detail: [en, id] }]`, using the same localized-array convention as the other text.
- **View:** a new `StoryChain` component renders the chain on a project slide in place of the one-liner paragraph. Each story is a button that expands and collapses its detail inline. Several stories can be open at once, and the expanded state is announced to assistive tech (`aria-expanded`). Slides without `stories` keep the one-liner.
- **Zero One slide (project `teazzi`):** title becomes "Zero One Group". The kicker shows role · period on all project slides. The stories cover: joining Zero One and the role; Teazzi (Go API, customer app, back office); the Moka POS integration; Sampoerna security fixes (`.......` for details); stack (`.......` for the Sampoerna stack); impact (`.......`).
- **MapTrack slide:** the stories are drawn from the current one-liner and experience text, keeping its existing `.......` gaps.
- The mockups, stack chips and "view detail" link stay as they are.

## Left to the builder
Exact story wording and icons, styling that matches the existing slide card palette, and any small motion on expand.
