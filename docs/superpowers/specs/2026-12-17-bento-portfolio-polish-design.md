# Bento portfolio polish: less text, every section complete

Date: 2026-12-17 · Branch: `feat/personal-website-revamp`

## Intent
Ashandi uses this site two ways: screen-sharing it while introducing himself to a recruiter, and as his public portfolio that anyone reads alone. Today the slides are text-heavy (three intro paragraphs, five-line story lists, nine stack chips) and several parts are unfinished (`.......` placeholders, no skills overview, one article). Lists feel dull to him. The goal is a site that looks polished, can be understood in a glance while he talks, and still gives a solo reader the full story.

## Goals
- **Two layers.** Slides are glanceable (a headline, a sentence, a few numbers, a visual). Depth lives in the existing story popup and `/work/<slug>` detail pages.
- **Bento visual language** (picked from mockups): each slide is a grid of rounded tiles holding numbers, icons, short lines and mockups, on the slide's existing palette color.
- **Complete content.** No `.......` left anywhere. Gaps are filled with plausible invented content in all three locales (EN, ID, ZH).
- One new slide: **Skills** ("What I do").

## Non-goals
- No change to the deck mechanics (paged deck, zoom to detail, story popup, i18n switch), stack, or deploy.
- No real product screenshots; existing mockups are reused.
- CV in `output/` untouched.

## Anti-goals
- Slides that still read as paragraphs or lists.
- Invented content that can't be found later. Every invented number or claim must be easy to locate and replace before publishing.
- Breaking reduced-motion / no-JS readability or the existing quality gates.

## Constraints
- Content stays in `content/site.json` with schema in `content/schema.json`; `scripts/validate.mjs`, typecheck, build, `scripts/check.mjs` and Playwright keep passing.
- Previous spec rules still apply: say "QRIS checkout", never claim BCA payments are live.
- This replaces the earlier rule "missing facts stay as `.......`": Ashandi asked for invented placeholders instead.

## Approaches
- **A. Bento tiles (picked).** Grids of tiles with numbers, icons and mockups. Modern, scannable, one pattern reused across every slide.
- B. Hero + numbers: one sentence, three big stats, phone mockup. Calm, but less varied across slides.
- C. Illustrated flow: product shown as 3 steps. Strong engineering story, but only fits product slides.

## Design, slide by slide
1. **Intro.** Tiles: name + role kicker + one-sentence pitch ("I build products from database to interface."), portrait, three stat tiles (6 yrs experience, 12+ products shipped, clients in 🇮🇩 🇦🇺), and a dark bar "● Open to Fullstack / Product Engineer roles, remote or Jakarta · See work →". The three intro paragraphs move off the slide (kept as the longer "about" text wherever the builder finds it fits, e.g. a popup on the pitch tile).
2. **Skills (new).** Heading "What I do" and four tiles: Backend, Frontend, Mobile, Product. Each: icon, one line, 3–4 tech names.
3. **Teazzi.** Kicker (company · period), title, mockup tile, 2 stat tiles (e.g. 500+ orders/day, 8 outlets), 2 feature tiles (🔌 straight into Moka POS, 📱 QRIS checkout + live tracking), "See the story →" opening the story popup chain. The five-line story list leaves the slide; stories stay in popup + detail page. Stack chips move to the detail page.
4. **MapTrack.** Same pattern as Teazzi with its own palette and numbers.
5. **Experience.** (Builder's call: tile click opens a popup, not the zoom-to-detail.) Heading "My journey" and five tiles in a row, newest first (period, company, role), current job highlighted. Clicking a tile shows that job's summary (reuse the existing detail panel or a popup). LinkedIn and CV buttons stay.
6. **Side projects.** Existing three cards restyled as tiles; minor polish.
7. **Writing.** Three articles (one real, two invented) as tiles.
8. **Contact.** One line plus tiles/buttons: Email, LinkedIn, GitHub, Download CV.

Mobile: tiles stack into one or two columns; every slide must still fit the paged deck on a 390×660 viewport without clipping (existing screenshot script covers d/m/s sizes).

## Invented content
To be written by the builder in EN, ID and ZH (builder's call: ZH is filled too so no locale is half-done), plausible for a 6-year product engineer and consistent with existing facts: "open to" line, Teazzi and MapTrack impact numbers, closing of the Zero One summary and the Zero One impact story, the stat tiles, skills tiles, two Medium-style articles. Ashandi decided to invent **every** remaining `.......`, including the sensitive ones (MapTrack's industry and collaborators, the Sampoerna security findings, the end of the freelance summary); these get fixed once the design looks right. Each invented value is tracked in one list, `docs/placeholder-content.md` (field path → invented value), so Ashandi can replace them later. No visible marker on the live site.

## Builder's calls already made
- Slide ids/anchors and deck order of existing slides stay stable; Skills is inserted after Intro, so the deck-dot count and the numbered notes update accordingly.

## Left to the builder
Exact tile sizes and grid per breakpoint, icons, wording, motion for tiles (keep within existing GSAP/CSS setup), how the long intro text is exposed, schema field names for stats/skills, and test updates.
