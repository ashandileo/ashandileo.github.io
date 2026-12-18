import { useEffect, useRef } from 'react';
import type { gsap } from 'gsap';

type Timeline = ReturnType<typeof gsap.timeline>;

/** `loop()` makes a timeline that repeats forever; call it once per panel so both keep moving. */
type Build = (loop: () => Timeline, q: (sel: string) => Element[]) => void;

/**
 * Plays looping GSAP scenes, nonstop, while the figure is on screen. Reduced motion
 * keeps the static markup, which already shows the end frame.
 */
export function useSceneLoop<T extends HTMLElement>(build: Build) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tls: Timeline[] = [];
    let visible = false;
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      tls.forEach(t => (visible ? t.play() : t.pause()));
    });
    io.observe(root);
    import('gsap').then(({ gsap: g }) => {
      if (dead) return;
      const loop = () => {
        const t = g.timeline({ repeat: -1, paused: !visible, defaults: { ease: 'power2.inOut' } });
        tls.push(t);
        return t;
      };
      build(loop, sel => Array.from(root.querySelectorAll(sel)));
    });
    return () => { dead = true; io.disconnect(); tls.forEach(t => t.kill()); };
  }, []);
  return ref;
}
