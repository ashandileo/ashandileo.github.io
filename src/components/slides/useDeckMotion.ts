import { useGSAP } from '@gsap/react';
import type { RefObject } from 'react';

const REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * Scroll-driven slide motion. GSAP is loaded lazily inside the effect so it
 * never runs during prerender, and nothing here touches wheel/touch/key events:
 * scrolling stays native, ScrollTrigger only adds a gentle snap.
 */
export function useDeckMotion(deck: RefObject<HTMLElement | null>): void {
  useGSAP(
    () => {
      const root = deck.current;
      if (!root || window.matchMedia(REDUCED).matches) return;
      let disposed = false;
      let cleanup: (() => void) | undefined;

      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          const slides = gsap.utils.toArray<HTMLElement>('[data-slide]', root);
          const vh = () => window.innerHeight || 1;

          slides.forEach(slide => {
            const content = slide.querySelector<HTMLElement>('.slide-inner');
            if (!content) return;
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
          const points = () => slides.map(s => Math.min(1, s.offsetTop / maxScroll()));
          ScrollTrigger.create({
            trigger: root,
            start: 'top top',
            end: () => '+=' + maxScroll(),
            invalidateOnRefresh: true,
            snap: {
              snapTo: value => points().reduce((best, p) => (Math.abs(p - value) < Math.abs(best - value) ? p : best), 0),
              duration: { min: 0.15, max: 0.4 },
              delay: 0.05,
              ease: 'power1.inOut'
            }
          });

          root.dataset.motion = 'on';
          // Native smooth hash-scroll is cut short when motion switches scroll-behavior to auto.
          const hashTarget = window.location.hash.length > 1 ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null;
          if (hashTarget) {
            ScrollTrigger.refresh();
            hashTarget.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
          return () => { delete root.dataset.motion; };
        });
        cleanup = () => mm.revert();
      });

      return () => {
        disposed = true;
        cleanup?.();
      };
    },
    { scope: deck }
  );
}
