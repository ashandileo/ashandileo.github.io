# Portfolio feedback round: intro, skills art, Teazzi mockup, back navigation

Date: 2026-12-17 · Branch: `feat/personal-website-revamp` · Follows `2026-12-17-bento-portfolio-polish-design.md`

## Intent
Ashandi reviewed the bento version. He prefers the old intro, finds the Skills slide empty and emoji-heavy, wants the Zero One slide to be as interactive as MapTrack while looking like the real Teazzi apps, and found that Back from a detail page lands on the first slide.

## Goals
1. **Intro:** restore the pre-bento intro (kicker, big name, intro paragraphs, tilted portrait with "Now at Zero One Group" badge, CTAs). Keep the clients-in-2-countries flags (🇮🇩 🇦🇺 + label) as one small element on it.
2. **Skills:** no emoji. Each of the four tiles gets a custom inline SVG illustration in the site's palette (cream/ink on the dark-green card, with Teazzi gold/blue accents). Tiles feel full: illustration on top, title, line, tools.
3. **Zero One slide:** works like the MapTrack slide: a feature menu beside a device frame; clicking a menu item switches the screen inside the frame. Menu has two groups:
   - *Customer app* (`apps/web`): e.g. login with WhatsApp OTP, outlet select, menu, QR payment, order tracking, profile / loyalty.
   - *Back office* (`apps/admin`): e.g. orders, customers, vouchers, loyalty tiers, banners, outlets.
   Customer items show a **phone frame**; back-office items morph the frame into a **small browser window** (picked option A). Screens are redrawn mockups that imitate the real Teazzi UI (colors, layout, type from `~/Desktop/teazzi/apps/web` and `apps/admin`), not screenshots.
4. **Back navigation:** leaving a slide for its detail page and coming back (browser Back or the page's back link) returns to that same slide, never the first.

## Non-goals
- No change to other slides, popups or content beyond the above.
- No real screenshots or copied client assets.

## Anti-goals
- Mockup claiming things the product doesn't do (keep "QRIS checkout", no "BCA live").
- Phone layout breaking (390×660 must still fit; existing phone rule hides project mockups, keep that).

## Approaches (for the Teazzi frame)
- **A. Frame morphs phone ↔ browser (picked).** Honest about two apps; one frame at a time keeps the slide calm.
- B. Phone and browser side by side: shows both at once but crowds the slide.
- C. Everything in a phone frame: simplest, admin looks wrong.

## Left to the builder
Exact screen list (5–7 per group is plenty), illustration drawings, morph animation (respect reduced motion), menu styling (reuse MapTrack's), root-cause and fix of the back bug with a browser test.
