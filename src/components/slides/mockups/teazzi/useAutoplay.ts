import { useEffect, useRef, useState, type RefObject } from 'react';

const ENTER = 1000; // after the slide comes into view
const LEAVE = 1500; // after the pointer leaves the demo
const IDLE = 6000; // after the last real input inside the demo
const TRAVEL = 450; // the tap dot reaches its target this long before the tap

/** One tap: what to press, and how long to leave the screen readable first. */
export type Tap = { target: string; after: number };

/** True while the demo is on screen and nobody is using it. Never under reduced motion. */
export function useIdle(root: RefObject<HTMLElement | null>) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const slide = el.closest<HTMLElement>('[data-slide]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const { signal } = events;
    let timer = 0;
    let resumeAt = 0;
    let inView = false;
    let wasShown = false;
    let x = NaN;
    let y = NaN;

    const sync = () => {
      window.clearTimeout(timer);
      // Paged slides are stacked, so being in the viewport is not enough: the covered ones are inert.
      const shown = inView && !slide?.hasAttribute('inert') && !document.hidden && !reduced.matches;
      if (shown && !wasShown) resumeAt = Math.max(resumeAt, Date.now() + ENTER);
      wasShown = shown;
      const wait = resumeAt - Date.now();
      const free = shown && !el.querySelector(':focus-visible');
      setIdle(free && wait <= 0);
      if (free && wait > 0) timer = window.setTimeout(sync, wait);
    };
    const hold = (ms: number) => { resumeAt = Math.max(resumeAt, Date.now() + ms); sync(); };
    const busy = () => hold(IDLE);

    el.addEventListener('pointermove', e => {
      // Browsers also send this when the page moves under a pointer that is standing still.
      if (e.clientX === x && e.clientY === y) return;
      x = e.clientX; y = e.clientY;
      busy();
    }, { signal });
    let pressed = false;
    el.addEventListener('pointerdown', () => { pressed = true; busy(); }, { signal });
    el.addEventListener('keydown', busy, { signal });
    el.addEventListener('pointerleave', () => {
      // Only looking: carry on soon. After a press, leave the visitor's result up for longer.
      if (!pressed) resumeAt = 0;
      hold(pressed ? IDLE : LEAVE);
      pressed = false;
    }, { signal });
    el.addEventListener('focusin', sync, { signal });
    el.addEventListener('focusout', () => hold(LEAVE), { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    reduced.addEventListener('change', sync, { signal });
    const view = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: .5 });
    view.observe(el);
    const cover = new MutationObserver(sync);
    if (slide) cover.observe(slide, { attributes: true, attributeFilter: ['inert'] });
    return () => { events.abort(); view.disconnect(); cover.disconnect(); window.clearTimeout(timer); };
  }, [root]);
  return idle;
}

/** Moves the dot to the tap's target, then presses the real control. `done` runs just before the press. */
export function useTap(root: RefObject<HTMLElement | null>, tap: Tap | null, key: string, done: () => void) {
  const dot = useRef<HTMLSpanElement>(null);
  const onDone = useRef(done);
  useEffect(() => { onDone.current = done; });
  const target = tap?.target;
  const after = tap?.after ?? 0;
  useEffect(() => {
    if (!target) return;
    const find = () => root.current?.querySelector<HTMLElement>(target);
    const move = window.setTimeout(() => {
      const to = find()?.getBoundingClientRect();
      const box = root.current?.getBoundingClientRect();
      if (!to || !box || !dot.current) return;
      dot.current.style.translate = `${to.left + to.width / 2 - box.left}px ${to.top + to.height / 2 - box.top}px`;
    }, Math.max(0, after - TRAVEL));
    const press = window.setTimeout(() => {
      const control = find(); // gone when the visitor already did this step: skip it
      if (control) dot.current?.animate([{ scale: 1 }, { scale: .6 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
      onDone.current();
      control?.click();
    }, after);
    return () => { window.clearTimeout(move); window.clearTimeout(press); };
  }, [root, target, after, key]);
  return dot;
}
