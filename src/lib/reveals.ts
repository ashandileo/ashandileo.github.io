import { splitText, type Split } from '../vendor/text-split.js';

/** Animation values for the homepage entrance. All times are milliseconds; duration is PER UNIT. */
export const motion = {
  duration: 620,
  wordStagger: 20,
  lineStagger: 60,
  maxLineStagger: 240,
  blockGap: 120,
  row: { duration: 420, gap: 60, rise: 8 },
  book: { duration: 720, gap: 80, rise: 24 },
  componentRise: 14,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  bookEasing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
};

// Never target both a container and its children: that would animate them twice.
export const selectors = {
  words: '.intro-copy > p, #about .text-stack > p, #contact .text-stack > p',
  lines: '.name-block h1, .name-block .role, .section-heading h2, #contact h2',
  row: '.masthead > .place, .page-controls > *, .socials > a',
  book: '#book-lineup > article',
  component: '.portrait-line, .demo-disclosure, .intro-actions, .section-heading .section-aside, .work-item, .experience-item, .expertise-item, .section-intro, .shelf-toolbar, #about .section-actions > .text-link, #contact .email-link, #contact .colophon',
};

export type Reveals = {
  setEnabled(value: boolean, replay?: boolean): void;
  replay(): void;
  /** Restore every split. Call before React writes new text into revealed nodes. */
  stop(): void;
  finish(): void;
  /** Settle everything up to an in-page navigation target so it is visible on arrival. */
  prepareNavigation(destination: Element): void;
  refresh(): void;
  dispose(): void;
};

/**
 * Reveal each target once, as it scrolls into view. Text is split into words or lines
 * and animated with WAAPI; splits are always reverted afterwards so React's DOM is
 * restored exactly.
 */
export function createReveals({ reducedMotion }: { reducedMotion: MediaQueryList }): Reveals {
  const targets = [...document.querySelectorAll<HTMLElement>(Object.values(selectors).join(','))];
  const seen = new Set<Element>();
  const active = new Map<Element, { split: Split | null; animations: Animation[] }>();
  const queued = new Set<Element>();
  let observer: IntersectionObserver | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let nextStart = 0;
  let enabled = true;
  let initialReveal = true;
  const cleanups: (() => void)[] = [];
  const on = <T extends EventTarget>(target: T, type: string, fn: EventListener, options?: AddEventListenerOptions | boolean) => {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };

  function settle(target: Element) {
    target.removeAttribute('data-reveal-pending');
    const entry = active.get(target);
    if (!entry) return;
    active.delete(target); // Promise callbacks must not restore an obsolete split.
    entry.animations.forEach(animation => animation.cancel());
    entry.split?.revert();
  }

  function stop() {
    observer?.disconnect();
    clearTimeout(timer);
    queued.clear();
    targets.forEach(settle);
    nextStart = 0;
  }

  function prepareNavigation(destination: Element) {
    for (const target of targets) {
      if (!destination.contains(target) && !(target.compareDocumentPosition(destination) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      queued.delete(target);
      seen.add(target);
      settle(target);
      observer?.unobserve(target);
    }
    if (!queued.size) { clearTimeout(timer); nextStart = 0; }
  }

  function reveal(target: HTMLElement) {
    target.removeAttribute('data-reveal-pending');
    const words = target.matches(selectors.words);
    const lines = target.matches(selectors.lines);
    const book = target.matches(selectors.book);
    const row = target.matches(selectors.row);
    let split: Split | null = null;
    try {
      split = words || lines
        ? splitText(target, { type: words ? ['words'] : ['lines'], mask: words ? 'words' : { lines: '.15em' } })
        : null;
      const units: HTMLElement[] = words ? split!.words : lines ? split!.lines : [target];
      const delayFor = (index: number) => (words ? index * motion.wordStagger : Math.min(index * motion.lineStagger, motion.maxLineStagger));
      const animations = units.map((unit, index) => unit.animate(words || lines ? [
        { transform: words ? 'translateY(100%)' : 'translateY(0.65em)', opacity: 0, filter: 'blur(3px)' },
        { transform: 'translateY(0)', opacity: 1, filter: 'blur(0px)' },
      ] : [
        { translate: `0 ${book ? motion.book.rise : row ? motion.row.rise : motion.componentRise}px`, opacity: 0, filter: 'blur(2px)' },
        { translate: '0 0', opacity: 1, filter: 'blur(0px)' },
      ], {
        duration: book ? motion.book.duration : row ? motion.row.duration : motion.duration,
        delay: delayFor(index),
        easing: book ? motion.bookEasing : motion.easing,
        fill: 'backwards',
      }));
      const entry = { split, animations };
      active.set(target, entry);
      Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
        if (active.get(target) === entry) { seen.add(target); settle(target); }
      });
      return delayFor(Math.max(0, units.length - 1)) + (row ? motion.row.gap : book ? motion.book.gap : motion.blockGap);
    } catch (error) {
      split?.revert();
      console.warn('Text reveal skipped; content remains readable.', error);
      return motion.blockGap;
    }
  }

  function drain() {
    clearTimeout(timer);
    if (!queued.size) { nextStart = 0; return; }
    const wait = nextStart - performance.now();
    if (wait > 0) { timer = setTimeout(drain, wait); return; }
    const target = targets.find(item => queued.has(item))!;
    queued.delete(target);
    nextStart = performance.now() + reveal(target);
    timer = setTimeout(drain, Math.max(0, nextStart - performance.now()));
  }

  function refresh({ replay = false } = {}) {
    stop();
    if (replay) seen.clear();
    // A restored tab can retain #contact while restoring scroll to the top.
    // Only settle early contact navigation when its destination is actually visible.
    if (!replay && location.hash === '#contact') {
      const contact = document.querySelector('#contact');
      const rect = contact?.getBoundingClientRect();
      if (contact && scrollY > 0 && rect && rect.top < innerHeight && rect.bottom > 0) prepareNavigation(contact);
    }
    if (!enabled || reducedMotion.matches || document.hidden || !('IntersectionObserver' in window)) return;
    // Reserve a visible first frame before the entrance, including cached loads.
    if (initialReveal || replay) { nextStart = performance.now() + 180; initialReveal = false; }
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const target = entry.target;
        if (entry.isIntersecting && !seen.has(target) && !active.has(target)) queued.add(target);
        else if (!entry.isIntersecting) {
          queued.delete(target);
          // Fast scrolling must not leave invisible content queued above the reader.
          if (entry.boundingClientRect.bottom <= 0) {
            settle(target);
            seen.add(target);
            io.unobserve(target);
          }
        }
      }
      drain();
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
    observer = io;
    for (const target of targets) {
      if (seen.has(target) || !target.isConnected || !target.getClientRects().length) continue;
      if (target.getBoundingClientRect().bottom <= 0) { seen.add(target); continue; }
      target.setAttribute('data-reveal-pending', '');
      io.observe(target);
    }
  }

  on(document, 'focusin', event => {
    for (const target of targets) if (target.contains(event.target as Node)) {
      queued.delete(target);
      seen.add(target);
      settle(target);
      observer?.unobserve(target);
    }
  });
  const main = document.querySelector('#main')!;
  let width = main.clientWidth;
  let resizeFrame = 0;
  const resize = new ResizeObserver(() => {
    if (width === main.clientWidth) return;
    width = main.clientWidth;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => refresh());
  });
  resize.observe(main);
  cleanups.push(() => resize.disconnect());
  if (document.fonts) on(document.fonts as unknown as EventTarget, 'loadingdone', () => refresh());
  on(window, 'beforeprint', stop);
  on(window, 'afterprint', () => refresh());
  on(window, 'pagehide', stop);
  // An interrupted entrance must not finish unseen in a background tab.
  on(document, 'visibilitychange', () => { if (document.hidden) stop(); else refresh(); });
  // A back/forward-cache restore is another visible entrance for the visitor.
  on(window, 'pageshow', event => { if ((event as PageTransitionEvent).persisted) refresh({ replay: true }); });

  return {
    setEnabled(value, replay = false) { enabled = value; refresh({ replay }); },
    replay() { refresh({ replay: true }); },
    stop,
    finish() { stop(); targets.forEach(target => seen.add(target)); },
    prepareNavigation,
    refresh: () => refresh(),
    dispose() { stop(); cleanups.forEach(fn => fn()); },
  };
}
