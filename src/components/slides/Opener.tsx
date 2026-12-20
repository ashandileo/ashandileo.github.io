import { useEffect, useRef, type CSSProperties } from 'react';
import { featuredProjects, site } from '../../lib/site';

/** The last card has landed by now (see the opener-deal delays in theme.css). */
const DEAL_MS = 1250;
/** Never hold the page longer than this, even if an asset is still loading. */
const MAX_WAIT_MS = 4000;
const REVEAL_MS = 1600;
const SKIP_MS = 200;

// Runs while the HTML is parsed, before first paint: plays on every load of the homepage,
// deep links included. Without JS the opener stays hidden. The timeout is a failsafe
// in case hydration never happens.
const boot = `(function(){try{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var r=document.documentElement;r.dataset.opening='deal';
setTimeout(function(){if(r.dataset.opening==='deal')delete r.dataset.opening},${MAX_WAIT_MS + 1500});
}catch(e){}})()`;

// Back to front: real slides, dealt into a fan so each one shows, then the intro lands on top
// and grows into the page. The faces are copies of the prerendered slides (see `fill`).
const slides = ['contact', 'experience', ...[...featuredProjects].reverse().map(p => `work-${p.slug}`), 'intro'];
const tilts = [-6, 4, -3, 5, -4, 3, -2];
const role = site.copy.en.role.split(' · ')[0];

// On a deep link the top card is the linked slide, so the pile grows into where the page opens.
// Runs right after the deck is parsed (rendered after <main>), so the faces exist before the
// first cards land. Same clean-up as the DeckIndex preview: a static copy without ids or state.
const fill = `(function(){try{
if(!document.documentElement.dataset.opening)return;
var cards=document.querySelectorAll('.opener-card[data-src]'),top=cards[cards.length-1];
var target=document.getElementById(decodeURIComponent(location.hash.slice(1)));
if(target&&target.matches('[data-slide]')&&target.id!==top.dataset.src){
[].forEach.call(cards,function(c){if(c.dataset.src===target.id)c.dataset.src=top.dataset.src});
top.dataset.src=target.id;
}
[].forEach.call(cards,function(card){
var slide=document.getElementById(card.dataset.src);if(!slide)return;
var c=slide.cloneNode(true);[c].concat([].slice.call(c.querySelectorAll('*'))).forEach(function(el){
['id','data-slide','data-active','data-behind','aria-hidden','inert','tabindex','aria-labelledby'].forEach(function(a){el.removeAttribute(a)});
});
var stage=document.createElement('div');stage.className='deck deck-preview-stage';stage.dataset.deck='paged';stage.appendChild(c);card.appendChild(stage);
});
}catch(e){}})()`;

export function OpenerFaces() {
  return <script dangerouslySetInnerHTML={{ __html: fill }} />;
}

export function Opener() {
  const count = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.opening !== 'deal') return;
    const started = performance.now();
    let timer = 0;

    // Drop the cloned slides once the deal is over so the page has a single copy of each.
    const end = () => {
      delete root.dataset.opening;
      document.querySelectorAll('.opener .deck-preview-stage').forEach(stage => stage.remove());
      stop();
    };
    const leave = (state: 'reveal' | 'skip', ms: number) => {
      window.clearInterval(poll);
      window.clearTimeout(timer);
      if (count.current) count.current.textContent = '100';
      root.dataset.opening = state;
      timer = window.setTimeout(end, ms);
    };
    // Any input goes straight to the page; the deck still handles the gesture itself.
    const skip = () => { if (root.dataset.opening !== 'skip') leave('skip', SKIP_MS); };
    const inputs = ['wheel', 'keydown', 'pointerdown', 'hashchange'];

    // The counter is honest: half of it is the deal's clock, half the checks that gate the reveal.
    const checks = () => {
      const portrait = document.querySelector<HTMLImageElement>('.intro-portrait img');
      return [!!document.querySelector('#main[data-deck="paged"]'), document.fonts.status === 'loaded', !portrait || portrait.complete];
    };
    const ready = () => checks().every(Boolean);
    let shown = 0;
    const tick = (elapsed: number) => {
      const target = Math.min(elapsed / DEAL_MS, 1) * 50 + checks().filter(Boolean).length / 3 * 49;
      shown = Math.max(shown, Math.min(99, Math.round(shown + (target - shown) * .35)));
      if (count.current) count.current.textContent = String(shown).padStart(2, '0');
    };
    const poll = window.setInterval(() => {
      const elapsed = performance.now() - started;
      tick(elapsed);
      if (elapsed >= MAX_WAIT_MS || (elapsed >= DEAL_MS && ready())) leave('reveal', REVEAL_MS);
    }, 50);
    const stop = () => {
      window.clearInterval(poll);
      window.clearTimeout(timer);
      inputs.forEach(type => window.removeEventListener(type, skip));
    };
    inputs.forEach(type => window.addEventListener(type, skip, { passive: true }));
    return stop;
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: boot }} />
      <div className="opener" aria-hidden="true">
        {slides.map((id, i) => {
          const top = i === slides.length - 1;
          return (
            <i
              key={id} data-src={id} className={top ? 'opener-card opener-card--intro' : 'opener-card'}
              style={{ '--i': i, '--x': top ? 0 : i - (slides.length - 2) / 2, '--tilt': `${top ? 0 : tilts[i % tilts.length]}deg` } as CSSProperties}
              // The faces are filled in by the inline script before hydration; leave them be.
              suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }}
            />
          );
        })}
        <p className="opener-count"><span ref={count}>00</span></p>
        <p className="opener-name">
          <span>{[...site.profile.name].map((ch, i) => <em key={i} style={{ '--c': i } as CSSProperties}>{ch === ' ' ? '\u00a0' : ch}</em>)}</span>
          <small>{role}</small>
        </p>
      </div>
    </>
  );
}
