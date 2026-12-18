import { useEffect, useRef, useState } from 'react';

/** True once the element is on screen; stays true after that.
    In the paged deck every slide is stacked in place and only the one with `data-active` is shown,
    so there the element also has to sit in the active slide. */
export function useInView<T extends Element>(threshold = 0.4) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const slide = el.closest('[data-slide]');
    const deck = slide?.closest('.deck');
    let intersecting = false;
    const check = () => {
      const paged = deck?.getAttribute('data-deck') === 'paged';
      if (intersecting && (!paged || slide?.hasAttribute('data-active'))) setInView(true);
    };
    const io = new IntersectionObserver(([e]) => { intersecting = !!e?.isIntersecting; check(); }, { threshold });
    io.observe(el);
    const mo = new MutationObserver(check);
    if (slide) mo.observe(slide, { attributes: true, attributeFilter: ['data-active'] });
    if (deck) mo.observe(deck, { attributes: true, attributeFilter: ['data-deck'] });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [inView, threshold]);
  return [ref, inView] as const;
}
