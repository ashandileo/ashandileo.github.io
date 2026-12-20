# Motion guidelines

User preference, set 12 September 2026: when asked for **smooth**, **halus** or
**fluid** motion, use the principles below to design component behaviour. The
focus is continuity of shape, input response, and relationships between motions
that feel sensible.

Design references and attribution are collected in [Credits](https://daniasyrofi.github.io/syrofolio/credits/).
The notes below keep the technical evidence from that study.

## Scope of the analysis and limits of the evidence

The analysis covers four examples the user sent: Search, Carousel, SloshSlider
and CreateMenu. It is not an audit of every Bencho component, nor a frame-rate
measurement on real devices.

Sources examined:

- User attachment `76211339-1ddb-4dfc-abdd-62f024f1d633/pasted-text.txt`:
  Search/Seek export with CSS.
- User attachment `e54ad1be-96b1-4507-87e3-68817df6ce88/pasted-text.txt`:
  Carousel export with CSS; `SHOTS` is intentionally empty.
- User attachment `48c9f788-c9d7-43a5-9f40-d2112964acf5/pasted-text.txt`:
  Create design notes, not the whole component.
- Slosh snippet and the four components' APIs in the user's message.
- [Bencho site](https://bencho.dev/),
  [the JS bundle examined](https://bencho.dev/assets/index-O7JKZZmz.js) and
  [the CSS examined](https://bencho.dev/assets/index-B2qFwCFP.css).
  Fetched 12 September 2026; bundle URLs may change on later deployments.
- The [referenced repository](https://github.com/lorenzo04us/Bencho) and the
  GitHub API endpoint returned HTTP 404 when checked. The cause is unknown.

The executed source is the reference for that version's behaviour. Comments help
explain design intent, but some numbers and descriptions are out of date.

## Design contract for future work

1. **Preserve object identity.** If a button becomes a panel, keep one surface
   that changes size. Content may change, but its outline and centre must show a
   clear relationship between the start and end states.
2. **Define geometry before timing.** Fix the centre, inset, motion bounds and
   radius rules. Icon motion that results from the shell growing does not need
   its own position animation.
3. **One driver for interdependent motion.** Derive position, scale, reveal or
   light from the same progress/position. This applies per motion system; it
   does not mean a whole component may only have one number.
4. **One owner per property.** Don't add a CSS transition to a value a spring
   already integrates. Split ring, drift and tilt into separate wrappers if each
   writes transform. Alternatively, a single writer may combine several
   transforms explicitly.
5. **Primary input responds immediately.** The handle follows the pointer during
   drag. Springs suit settling or secondary material that follows the handle.
   A press responds at once; never hold up the user's work for an animation.
6. **Follow-through motion follows its cause.** Release velocity sets carry;
   fill velocity sets surface tilt; depth sets scale and stacking order. Add
   motion when it explains a state change.
7. **Motion must be interruptible.** Take the current position when the target
   changes. Keep velocity for a retargeted spring; cancel settling when a new
   drag starts. Avoid stale timers that reopen a component already closed.
8. **Join phases without empty gaps.** Press, shell transform and content reveal
   can overlap. Don't wait for the shell to finish before showing content or
   making controls usable. Size the overlap to the context.
9. **Amplitude has limits.** A magnet needs only a few pixels, carry is capped so
   the object stays trackable, and hover stops when it interferes with dragging
   or typing.
10. **Smooth includes function and rendering cost.** Focus, keyboard, touch,
    reduced motion, contrast and loops that stop when idle are part of the end
    result.

## How the four examples work

### Search: the shell grows around the icon

The provided export uses `SHUT = 64`, `LENS = 28`, so the inset is
`(64 - 28) / 2 = 18px`. The default field is 320px, or 280px on narrow layouts.
The 44/18/13 numbers in the comments describe an earlier version.

Shell width follows a spring. Reveal progress is computed from the width being
drawn, not from a separate timer:

```js
p = clamp((widthNow - shut) / Math.max(1, openWidth - shut), 0, 1);
reveal = clamp((p - 0.55) / 0.45, 0, 1);
```

Text appears over the last 45% of the progress range; the comment calls it the
"last third", but the formula starts at 55%. Text also shifts up to 6px from the
same reveal value. The icon stays pinned to the left inset. The frame keeps the
composition centred.

The default 32px radius at 64px height yields a circle/pill. The source CSS uses
`--sek-r`, so a smaller corner prop really does change the shape; `999px` in the
notes is not an absolute rule for every setting.

A click gives a 90ms press beat, then opens and focuses the input together.
The magnet reads the non-moving frame, corrects for display scale, and limits
the pull with a 110px radius and a 2–7px envelope. The magnet listener is removed
when open; the last offset is not explicitly reset in that effect. For a product
adaptation, return the offset to centre on open.

Width is owned by the JS spring; magnet/press transform is owned by CSS. So having
a spring and CSS in the same component is valid because they control different
properties.

### Carousel: one ring position produces the whole composition

`turn` is a continuous position in card-step units. For each card:

```js
theta = (index - turn) * (2 * Math.PI / count);
frontness = (Math.cos(theta) + 1) / 2;
x = Math.sin(theta) * orbit;
y = -(1 - frontness) * lift;
scale = mix(backScale, 1, frontness);
zIndex = Math.round(frontness * 100);
```

With this, cards automatically shrink and rise as they move to the back.
The export uses `lift = 38px`; the notes sent say 22px. Depth is explained well
enough by position, scale and stacking order; card opacity does not change, so the
carousel as a whole doesn't appear to pulse while dragged.

`turn` is not clamped or wrapped while animating. Trigonometry is already periodic;
interpolating a wrapped value across the seam can pick the wrong route. Modulo may
be used for logical labels/indices, separate from the continuous animated position.

During drag: `turn = turnAtGrab - dx / 140`. Velocity is measured from the latest
pointer samples and smoothed. Release projects carry over 150ms, capped at ±2
steps, then picks an integer target. Settling uses a quartic ease-out
`1 - (1 - p)^4`, not a spring. The default duration is 620ms; the settle knob changes it.

The `slot → float → card` wrappers separate ring, CSS drift and spring tilt. Drift
uses a different period per card. Tilt and light read the same pointer position;
tilt is disabled during drag. Shadows stay fixed so they don't flicker in turn.
Caveat: the tilt source reads the transformed card's bounding box; the stable-frame
rule from Search is not applied evenly across all components.

### Slosh: stiff control, content with mass

The handle takes the pointer value directly. The fill follows the handle through a
secondary spring. On release, the handle moves with its last velocity, decaying.
So the springiness lives in the material that follows the control.

With `soft = viscosity / 100`, fill stiffness is `0.34 - 0.29 * soft` and per-frame
velocity retention is `0.74 + 0.22 * soft`. Higher retention means less energy lost,
even though the variable is called damping. A viscosity of zero snaps the fill to
the handle and clears fill velocity. Handle momentum is a separate knob: zero
viscosity alone does not disable coasting after release.

A fill hitting 0/100 bounces with velocity reversed and multiplied by 0.42.
The leading edge is made with `clip-path`, leaning from fill velocity capped at
±20px. The bar body stays attached to the track.

The live bundle confirms these mechanics, direct DOM writes, slider keyboard
support, and stopping the loop once all values are at rest. However, the live CSS
colours already differ from the 0.14/0.24 alpha example sent. Keep the principle of
material contrast when mapping to your own theme, rather than copying alpha unchecked.

### Create: a continuous primary surface and highlight

The user's notes describe a shell changing from pill to panel, a 95ms press
overlapping a roughly 120ms shrink, and width/height/radius using 480ms on the same
curve. Rows follow at `70 + index * 38ms`. The design intent is clear: one whole
transformation with no empty panel phase or wobbling corners.

**The live version differs:** the bundle examined opens after 60ms, shows rows with a
`30 + index * 22ms` delay, and moves the shell with Framer Motion using a spring
config of `stiffness: 420, damping: 30, mass: 0.5`. The continuous damping ratio
`30 / (2 * sqrt(420 * 0.5)) ≈ 1.035` indicates an overdamped config: this spring
supports the goal of settling without oscillation from rest. So the engine change
from the CSS notes does not automatically mean the no-bounce intent was dropped.
The live shell measures 212×166px when open; pill width follows the measured label.
The CSS uses absolute inset and auto margins to centre the shell. So don't describe
the whole live Create as a 480ms CSS animation without a spring, or as geometry
without measurement.

The hover highlight stays a single element that moves between rows. Travel transform
and stretch scale have different timing; stretch is fast and recovers more slowly.
The live CSS uses 380ms travel and 110ms scale in/300ms back, with a 0.96×1.16
stretch. The live version doesn't apply a goo filter to `.crt-blobs` as one of the
notes did.

The adaptation principles: a stable shell centre, dimensions moving in unison,
content present while the shell moves, a highlight that keeps its identity, and a
spring chosen only if its radius and settling are clean at the actual size.

## Choosing an animation engine

| Situation | Chosen model | Reason |
| --- | --- | --- |
| Hover/press or a simple state change | CSS transition with explicit properties | Can retarget from the currently displayed value |
| Primary drag | Direct pointer value | Keeps the control feeling attached to the hand |
| Elastic return or material that follows input | Spring with position and velocity | Keeps continuity when the target changes |
| Throw toward a definite slot | Velocity projection, then easing to the target | Lands on a valid, easy-to-follow position |
| Panel morph | Shared progress or identical timing | Keeps dimensions, corners and content linked |
| Ambient drift that is genuinely needed | CSS transform keyframes on its own wrapper | Doesn't collide with drag or tilt |

This project uses HTML/CSS and vanilla JavaScript in the main portfolio. These
patterns can be applied with the existing runtime; there's no need to install React
or Framer Motion just because the source examples use them.

## Implementation notes and checks

The spring helper in the attachment uses a timestep in 60Hz frame units:

```js
dt = clamp(elapsedMs / 16.67, 0, 2.5);
velocity += (target - position) * stiffness * dt;
velocity *= retention ** dt;
position += velocity * dt;
```

Exponential retention normalises decay against time. Position integration is still
numerical and not exactly the same at every refresh rate; the clamp also deliberately
discards some time after a stall. For sensitive springs, use a fixed timestep with
bounded substeps or an analytic solver, then check 60Hz/120Hz and frame drops.

Stop thresholds must match their units. The helper uses delta and velocity <0.02;
this number should be re-evaluated for pixel positions versus a -1..1 pointer.
Carousel itself uses the same helper for a normalised pointer and 0..1 light, so the
comment that every caller uses pixels is not entirely accurate.

When adapting to a product:

- Test fast open–close, reversing mid-motion, dragging while settling, pointer leave,
  pointercancel/lost capture, resize, zoom and dynamic content. Nothing may snap to an
  old position, and no gesture may stay active after cancellation.
- Measure input against stable coordinates if the output moves too; correct for visual
  scale. Batch layout reads before style writes where possible.
- Keep one active writer per property. Autoplay and settle modes must be mutually
  exclusive; the Carousel source has a separate spin loop that needs extra
  coordination if autoplay is enabled in an interactive carousel.
- Stop rAF, timers and listeners when done/unmounted. Pause ambient motion when
  hidden/offscreen; CSS keyframes don't automatically make everything free.
- Prefer transform/opacity for movement. Width/height are fine for geometry morphs
  that genuinely need them within a stable frame; measure layout/paint cost.
  Clip-path, gradients, blur and shadows also need profiling, not an assumed GPU path.
- Reduced motion simplifies movement and removes unnecessary drift/coast. CSS alone
  doesn't stop JS springs; handle both, including preference changes mid-session
  where relevant.
- Keep focus-visible, keyboard, ARIA values, hit targets and clear dismissal. Hidden
  content must not stay tabbable. Test focus on open/close.
- The example Search uses `inputMode="none"` on touch for the gallery demo. A product
  Search must open the normal keyboard. A product Create needs keyboard, Escape and
  proper focus return; the example source is not proof of full accessibility.
- Map surface/ink/font to existing tokens, with fallbacks at the component root. Don't
  add glass or strokes just to chase a smooth impression.

If you ever take the implementation, include the MIT notice matching the
[Bencho licence](https://bencho.dev/licence). The Carousel photos are not part of
that licensed export; use project assets. This document holds analysis and
preferences, not component copies for production.

## Measures of success

The result fits when objects stay legible through transitions, the first response
feels immediate, direction changes don't jump, components stay usable while moving,
motion relationships make sense, and idle/reduced-motion use stays good. Long
durations, bounce, blur and many animation layers are not requirements for success.

## GSAP rules for the slide deck

- Import GSAP only in client code (inside `useGSAP`, effects or event handlers, via
  dynamic `import('gsap')`), never at the top of a module rendered during prerender.
- Motion is an enhancement on top of readable HTML. With JS off or
  `prefers-reduced-motion: reduce`, no timeline runs and links are plain `<a href>`.
- The home deck pages: it may `preventDefault` wheel, touch and paging keys while paged mode is on, and only there. Paged mode never runs under reduced motion or without JS. Detail pages never take over scrolling.
- The slide-to-detail zoom ignores further clicks while it runs, and falls back to
  the plain link for modified clicks and non-primary buttons.
