import { useGSAP } from '@gsap/react';
import type { RefObject } from 'react';

const REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * Scroll-driven slide motion. GSAP is loaded lazily inside the effect so it
 * never runs during prerender, and nothing here prevents wheel/touch/key
 * events: scrolling stays native, ScrollTrigger only adds a gentle snap.
 * Any failure reverts everything so content stays fully visible.
 */
export function useDeckMotion(deck: RefObject<HTMLElement | null>): void {
  useGSAP(
    () => {
      const root = deck.current;
      if (!root || window.matchMedia(REDUCED).matches) return;
      let disposed = false;
      let userScrolled = false;
      let revert: (() => void) | undefined;
      const markScrolled = () => { userScrolled = true; };
      const inputs = ['wheel', 'touchstart', 'keydown'] as const;
      inputs.forEach(e => window.addEventListener(e, markScrolled, { passive: true }));

      const fail = () => {
        revert?.();
        revert = undefined;
        delete root.dataset.motion;
        root.querySelectorAll<HTMLElement>('[data-motion-target]').forEach(el => {
          el.removeAttribute('data-motion-target');
          el.style.removeProperty('opacity');
          el.style.removeProperty('transform');
        });
      };

      Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
        .then(([{ gsap }, { ScrollTrigger }]) => {
          if (disposed) return;
          gsap.registerPlugin(ScrollTrigger);
          const mm = gsap.matchMedia();
          revert = () => mm.revert();
          mm.add('(prefers-reduced-motion: no-preference)', () => {
            try {
              const slides = gsap.utils.toArray<HTMLElement>('[data-slide]', root);
              const vh = () => window.innerHeight || 1;

              slides.forEach(slide => {
                const content = slide.querySelector<HTMLElement>('.slide-inner, .project-card') ?? slide.firstElementChild;
                if (!(content instanceof HTMLElement)) return;
                content.setAttribute('data-motion-target', '');
                const hold = Math.max(0, slide.offsetHeight / vh() - 1);
                const tl = gsap.timeline({
                  defaults: { ease: 'none' },
                  scrollTrigger: { trigger: slide, start: 'top bottom', end: 'bottom top', scrub: 0.4 }
                });
                tl.fromTo(content, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1 })
                  .to({}, { duration: hold })
                  .to(content, { scale: 0.94, opacity: 0.4, duration: 1 });
              });

              const maxScroll = () => Math.max(1, root.offsetTop + root.offsetHeight - vh());
              // Snap targets: each slide's start, plus the end of slides taller than the viewport.
              const stops = () => slides.flatMap(s => {
                const end = s.offsetTop + s.offsetHeight - vh();
                return s.offsetHeight > vh() * 1.2 && end > s.offsetTop ? [s.offsetTop, end] : [s.offsetTop];
              });
              const snapTo = (value: number) => {
                const max = maxScroll();
                const pos = value * max;
                const nearest = stops().reduce((b, p) => (Math.abs(p - pos) < Math.abs(b - pos) ? p : b), 0);
                // Mid-way through a tall slide the reader is reading: leave the scroll alone.
                const reading = slides.some(s => {
                  const end = s.offsetTop + s.offsetHeight - vh();
                  return s.offsetHeight > vh() * 1.2 && pos > s.offsetTop && pos < end;
                });
                if (reading && Math.abs(nearest - pos) > vh() * 0.3) return value;
                return Math.min(1, nearest / max);
              };
              ScrollTrigger.create({
                trigger: root,
                start: 'top top',
                end: () => '+=' + maxScroll(),
                invalidateOnRefresh: true,
                snap: { snapTo, duration: { min: 0.15, max: 0.4 }, delay: 0.05, ease: 'power1.inOut' }
              });

              root.dataset.motion = 'on';
              const id = window.location.hash.length > 1 ? decodeURIComponent(window.location.hash.slice(1)) : '';
              const hashTarget = id ? document.getElementById(id) : null;
              // Motion turns native smooth scroll off, which cuts a hash jump short; finish it unless the visitor already moved.
              if (hashTarget && !userScrolled) {
                ScrollTrigger.refresh();
                hashTarget.scrollIntoView({ block: 'start', behavior: 'instant' });
              }
            } catch (error) {
              console.error('deck motion failed', error);
              fail();
            }
            return () => { delete root.dataset.motion; };
          });
        })
        .catch(error => {
          console.error('deck motion failed', error);
          fail();
        });

      return () => {
        disposed = true;
        inputs.forEach(e => window.removeEventListener(e, markScrolled));
        revert?.();
      };
    },
    { scope: deck }
  );
}
