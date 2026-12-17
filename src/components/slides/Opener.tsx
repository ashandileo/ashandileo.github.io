import { useEffect, type CSSProperties } from 'react';
import { featuredProjects, site } from '../../lib/site';

const SEEN_KEY = 'opener-seen';
/** The last card has landed by now (see the opener-deal delays in theme.css). */
const DEAL_MS = 1100;
/** Never hold the page longer than this, even if an asset is still loading. */
const MAX_WAIT_MS = 4000;
const REVEAL_MS = 1600;
const SKIP_MS = 200;

// Runs while the HTML is parsed, before first paint: plays once per tab session, only on a
// plain visit to the homepage. Without JS the opener stays hidden. The timeout is a failsafe
// in case hydration never happens.
const boot = `(function(){try{
if(location.hash.length>1||matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('${SEEN_KEY}'))return;
sessionStorage.setItem('${SEEN_KEY}','1');
var r=document.documentElement;r.dataset.opening='deal';
setTimeout(function(){if(r.dataset.opening==='deal')delete r.dataset.opening},${MAX_WAIT_MS + 1500});
}catch(e){}})()`;

// Back to front. The cream card on top is the intro card itself.
const cards = ['#B94225', '#3E2F5B', ...featuredProjects.flatMap(p => p.palette?.accent ?? []).reverse(), '#F4EDE1'];
const tilts = [-9, 7, -5, 8, -7, 4, -3];

export function Opener() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.opening !== 'deal') return;
    const started = performance.now();
    let timer = 0;

    const end = () => { delete root.dataset.opening; stop(); };
    const leave = (state: 'reveal' | 'skip', ms: number) => {
      window.clearInterval(poll);
      window.clearTimeout(timer);
      root.dataset.opening = state;
      timer = window.setTimeout(end, ms);
    };
    // Any input goes straight to the page; the deck still handles the gesture itself.
    const skip = () => { if (root.dataset.opening !== 'skip') leave('skip', SKIP_MS); };
    const inputs = ['wheel', 'keydown', 'pointerdown', 'hashchange'];

    const ready = () => {
      const portrait = document.querySelector<HTMLImageElement>('.intro-portrait img');
      return !!document.querySelector('[data-deck="paged"]') && document.fonts.status === 'loaded' && (!portrait || portrait.complete);
    };
    const poll = window.setInterval(() => {
      const elapsed = performance.now() - started;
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
        {cards.map((color, i) => (
          <i
            key={color} className={i === cards.length - 1 ? 'opener-card opener-card--intro' : 'opener-card'}
            style={{ '--i': i, '--tilt': `${i === cards.length - 1 ? 0 : tilts[i % tilts.length]}deg`, background: color } as CSSProperties}
          />
        ))}
        <p className="opener-name"><span>{site.profile.name}</span></p>
      </div>
    </>
  );
}
