# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Ashandi Leonadi's portfolio, built on the Syrofolio template (source-available license; keep third-party names and license notices). TanStack Start + React 19, prerendered to static HTML and deployed on Vercel. Node 22+.

## Commands

```sh
npm run dev            # vite dev (also serves api/story.ts via the devApi plugin, env from .env.local)
npm run typecheck      # tsc --noEmit
npm test               # node --test tests/*.test.mjs (content + flow unit tests)
node --test tests/flow.test.mjs                    # single unit test file
npm run check          # validate content + typecheck + build + check dist/client output
npm run build          # vite build → dist/client, then scripts/postbuild.mjs (sitemap, robots, manifest)
npm run cv:pdf         # regenerate CV PDF
```

No browser tests: UI is checked manually in `npm run dev`. Read `docs/motion-guidelines.md` before changing motion.

## Architecture

- **Content is data.** Almost all copy lives in `content/site.json` (shape in `content/schema.json`, enforced by `scripts/validate.mjs`, which `vite.config.ts` runs at startup so bad content fails the build). Types and accessors live in `src/lib/site.ts`.
- **i18n:** locales are `en` and `id`. `Localized` fields are arrays ordered like `locales` in `src/lib/site.ts` / `scripts/validate.mjs`. `copy.<lang>` holds authored HTML strings (`copyFor`); UI chrome strings live in `uiStrings` in `src/lib/i18n.ts`. Every new string needs both languages.
- **Routes** (`src/routes/`, file-based; `routeTree.gen.ts` is generated): home `index.tsx` is a slide deck (`src/components/slides/`), `work/$slug.tsx` project detail pages, `writing/`, `credits`, `404`. Work pages aren't linked from home, so `vite.config.ts` lists them explicitly for the prerender crawler.
- **Projects → stories:** a project has `stories`; each story can reference a `visual` (a node id in the project's `diagram`, highlighted in the flow preview — `src/lib/flow.ts`, `FlowDiagram.tsx`), an `icon` (drawing id in `FeatureArt.tsx`), and an `illustration` (component id in `slides/illustrations/`, rendered on the detail page via `shared/StorySections.tsx`). Adding an illustration means creating the component and registering its id in `slides/illustrations/index` (`illustrationFor`).
- **Job tracker:** private `/tracker` page (noindex, kept out of the sitemap, 404 on GitHub Pages) backed by `api/tracker.ts` + Neon (`db/schema.sql`). Single-password login (`TRACKER_PASSWORD`, `TRACKER_SESSION_SECRET`) issues a signed httpOnly cookie. Logic in `src/lib/tracker.ts` / `trackerSession.ts`; terms in `GLOSSARY.md`.
- **Story likes:** `api/story.ts` is a Vercel function backed by Neon Postgres (`db/schema.sql`, `DATABASE_URL`); keys are `<project slug>:<story id>`, so renaming a slug or story id orphans existing likes.
- **Components:** `src/components/slides/` is the home deck; `src/components/shared/` holds components used across pages (incl. `PortfolioContext`, the language/reveal state); shared hooks live in `src/hooks/`.
- **CV:** source in `cv/cv.html`, see `cv/README.md`.
- **Static assets:** hand-authored runtime files and styles in `public/assets/`; Vite bundles go to `_build/` to keep them apart. `dist/` is not committed.

## Content rules

Terms are defined in `GLOSSARY.md` (Project, Story, Illustration, Before/after, Client renamed).
- Never show real client names, companies or replicas of client UI. Illustrations are abstract. Renamed clients set `clientRenamed: true` (e.g. Brewly); unnamed ones are "an enterprise client".
- Story copy runs problem → what Ashandi built → impact.
