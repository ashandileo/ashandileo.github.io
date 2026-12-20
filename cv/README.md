# cv/ — CV sources

Ashandi's CV. Not part of the website build; nothing here is bundled or prerendered.

| File | Role |
| --- | --- |
| `cv.html` | Source of the downloadable CV. A4 layout from its own `@page` rule, Inter from Google Fonts. |
| `cv-general-software-product-engineer.md` | Plain-text CV for general software/product engineer roles. Reference only; no script reads it. |

## Updating the CV

1. Edit `cv.html`.
2. Run `npm run cv:pdf` (needs network for the font). `scripts/cv-pdf.mjs` prints it with Playwright's Chromium to `public/assets/documents/Ashandi_Leonadi_CV_2026.pdf`, which the site links to.
3. Open the PDF and check it still fits the intended pages.
4. Commit `cv.html` and the regenerated PDF together.

If a fact changes, update `cv.html`, the Markdown CV and `content/site.json` together so they agree.

## Rules

- Every claim must be something Ashandi can defend in an interview; never inflate scope, numbers or ownership.
- Follow the client confidentiality rules in the root `CLAUDE.md`: no real client names unless Ashandi chose to keep them.
- English only.
- Don't rename `cv.html` or the PDF path without updating `scripts/cv-pdf.mjs` and the links in `src/components/slides/IntroSlide.tsx` and `ContactSlide.tsx`.
