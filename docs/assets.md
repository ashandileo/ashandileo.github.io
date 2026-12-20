# Assets and ownership

- **Portrait:** `public/assets/images/portrait.webp` (photo) and `portrait-cartoon.svg` (the intro's cartoon, drawn from the photo). Both are Ashandi Leonadi's likeness and are not covered by the code license.
- **Company marks:** `public/assets/images/companies/`; where each mark came from is recorded in its `NOTICE.md`. A mark does not imply endorsement.
- **Project screenshots and gallery photos:** `public/assets/images/projects/` (side projects) and `gallery/` (team photos). Client work is never shown as screenshots; it is drawn as abstract illustrations in `src/components/slides/illustrations/` (see the confidentiality rules in `CLAUDE.md`).
- **Article covers:** `public/assets/images/notes/`, original SVGs.
- **CV:** `public/assets/documents/Ashandi_Leonadi_CV_2026.pdf`, generated from `cv/cv.html` (see `cv/README.md`).

## Third-party notices

Keep these files next to the assets they cover:

- Heroicons: `public/assets/icons/HEROICONS-LICENSE.txt`.
- Kugiri text splitter: `public/assets/folio/enhancements/vendor/LICENSE` and `NOTICE.md`; Caveat font with its OFL notice in the same directory.
- Fonts in `public/assets/fonts/`: unmodified upstream binaries, each with its OFL notice.
- `src/vendor/`: vendored text-split module with its `LICENSE`.

Design references are listed on the generated Credits page (`src/routes/credits.tsx`). The Syrofolio template's earlier MIT licensing is preserved in `licenses/previous-release.txt`; the current license is `LICENSE`.
