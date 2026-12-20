# Ashandi Leonadi — personal website

Static portfolio built from the [Syrofolio](https://github.com/daniasyrofi/syrofolio) template by Dani Asyrofi, used under the Syrofolio Source-Available License 1.0 (see `LICENSE` and `/credits`).

## Develop

Requires Node.js 22+.

```sh
npm ci
npm run dev        # http://127.0.0.1:4310 (override with PORT=...)
```

Edit content in `content/site.json`.

## Layout

| Path | What's there |
| --- | --- |
| `content/` | Site copy and data (`site.json`, validated against `schema.json`), music lists |
| `src/routes/` | Pages (TanStack Start, file-based) |
| `src/components/slides/` | Home slide deck, story illustrations and flow previews |
| `src/components/shared/` | Components used across pages (article shell, masthead, writing shelf, portfolio context) |
| `src/hooks/` | Shared React hooks |
| `src/lib/` | Content types and accessors, i18n, flow layout |
| `api/`, `db/` | Story likes API (Vercel function) and its Postgres schema |
| `public/assets/` | Static files: images, fonts, CV PDF, hand-authored styles |
| `cv/` | CV source; `npm run cv:pdf` prints it to the PDF |
| `scripts/` | Content validation, build checks, postbuild, CV PDF |
| `tests/` | Unit tests (`*.test.mjs`) |
| `docs/` | Deployment, motion guidelines, asset notices, placeholder content still to replace |

## Verify and build

```sh
npm run check
npm test
npm run build      # TanStack Start prerender → dist/client/
```

Deployment: `docs/deployment.md`.
