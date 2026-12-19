import { useGSAP } from '@gsap/react';
import type { RefObject } from 'react';

const REDUCED = '(prefers-reduced-motion: reduce)';
const COOLDOWN_MS = 250;
const NEXT_KEYS = ['ArrowDown', 'PageDown', ' '];
const PREV_KEYS = ['ArrowUp', 'PageUp'];
// Must match the [data-behind] peek in theme.css.
const PHONE = '(max-width: 700px)';
const PEEK_SCALE = 0.94;
const PEEK_Y = -16;
const PEEK_Y_PHONE = -8;
const PEEK_BRIGHTNESS = 0.55;

const hashSection = (root: HTMLElement): HTMLElement | null => {
  if (window.location.hash.length < 2) return null;
  let id = window.location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* keep raw id */ }
  const el = document.getElementById(id)?.closest<HTMLElement>('[data-slide]');
  return el && root.contains(el) ? el : null;
};

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/**
 * Paged slide deck: one gesture = one section. GSAP + Observer load lazily in
 * the effect (never during prerender). Paged mode only runs with JS and
 * reduced motion off; any failure reverts so native scroll returns.
 */
export function usePagedDeck(deck: RefObject<HTMLElement | null>): void {
  useGSAP(
    () => {
      const root = deck.current;
      if (!root || window.matchMedia(REDUCED).matches) return;
      let disposed = false;
      let revert: (() => void) | undefined;

      const clean = () => {
        delete root.dataset.deck;
        root.querySelectorAll<HTMLElement>('[data-slide]').forEach(s => {
          s.removeAttribute('inert');
          s.removeAttribute('aria-hidden');
          s.removeAttribute('data-active');
          s.removeAttribute('data-behind');
          s.style.removeProperty('visibility');
          s.style.removeProperty('z-index');
          s.querySelectorAll<HTMLElement>('.slide-title[tabindex]').forEach(h => h.removeAttribute('tabindex'));
          const card = s.querySelector<HTMLElement>('.slide-inner, .project-card');
          [card, ...(card ? Array.from(card.children) : [])].forEach(el => {
            if (el instanceof HTMLElement) el.removeAttribute('style');
          });
        });
      };
      const fail = () => {
        revert?.();
        revert = undefined;
        clean();
      };

      Promise.all([import('gsap'), import('gsap/Observer')])
        .then(([{ gsap }, { Observer }]) => {
          if (disposed) return;
          gsap.registerPlugin(Observer);
          const mm = gsap.matchMedia();
          revert = () => mm.revert();
          mm.add('(prefers-reduced-motion: no-preference)', () => {
            let observer: { kill: () => void } | undefined;
            let timeline: gsap.core.Timeline | undefined;
            let cooldown: number | undefined;
            let onKey: ((e: KeyboardEvent) => void) | undefined;
            let onHash: (() => void) | undefined;
            let onWheel: (() => void) | undefined;
            let onPrev: (() => void) | undefined;
            let onNext: (() => void) | undefined;
            const prevButton = document.querySelector<HTMLButtonElement>('[data-deck-prev]');
            const nextButton = document.querySelector<HTMLButtonElement>('[data-deck-next]');
            try {
              const slides = gsap.utils.toArray<HTMLElement>('[data-slide]', root);
              if (slides.length < 2) throw new Error('no slides');
              const dots = Array.from(document.querySelectorAll<HTMLElement>('.deck-dots i'));
              const announce = document.querySelector<HTMLElement>('[data-deck-announce]');
              const cardOf = (s: HTMLElement) => s.querySelector<HTMLElement>('.slide-inner, .project-card') ?? (s.firstElementChild as HTMLElement);
              const titleOf = (s: HTMLElement) => {
                const id = s.getAttribute('aria-labelledby');
                return (id && document.getElementById(id)) || s.querySelector<HTMLElement>('.slide-title, h1, h2');
              };
              let cur = Math.max(0, slides.indexOf(hashSection(root) ?? slides[0]));
              let busy = false;
              let cooling = false;
              // A hash change that arrives mid-transition is applied once it ends.
              let pendingHash = false;

              const mark = (n: number) => {
                slides.forEach((s, i) => {
                  s.toggleAttribute('inert', i !== n);
                  if (i === n) { s.removeAttribute('aria-hidden'); s.setAttribute('data-active', ''); }
                  else { s.setAttribute('aria-hidden', 'true'); s.removeAttribute('data-active'); }
                  s.removeAttribute('data-behind');
                });
                dots.forEach((d, i) => d.classList.toggle('on', i === n));
                if (prevButton) prevButton.disabled = n === 0;
                if (nextButton) nextButton.disabled = n === slides.length - 1;
              };
              // The previous section peeks behind the active card once it is at rest.
              const rest = (n: number) => slides[n - 1]?.setAttribute('data-behind', '');

              const settle = (n: number, focus: boolean) => {
                const title = titleOf(slides[n]);
                if (focus && title) {
                  title.setAttribute('tabindex', '-1');
                  title.focus({ preventScroll: true });
                }
                if (announce && title) announce.textContent = title.textContent;
                slides[n].dispatchEvent(new CustomEvent('deckenter'));
                const h = '#' + slides[n].id;
                if (slides[n].id && window.location.hash !== h) {
                  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + h);
                }
              };

              // Cooldown ends only after the wheel has been quiet for COOLDOWN_MS, so trackpad
              // momentum from the same flick cannot trigger a second change.
              const cool = () => {
                cooling = true;
                window.clearTimeout(cooldown);
                cooldown = window.setTimeout(() => { cooling = false; }, COOLDOWN_MS);
              };
              onWheel = () => { if (busy || cooling) cool(); };
              window.addEventListener('wheel', onWheel, { passive: true });

              const go = (n: number, viaKey = false) => {
                if (busy || (cooling && !viaKey) || n < 0 || n >= slides.length || n === cur) return;
                busy = true;
                const dir = n > cur ? 1 : -1;
                const from = slides[cur];
                const to = slides[n];
                const cardA = cardOf(from);
                const cardB = cardOf(to);
                // Arriving from below starts at the card's end, from above at its top.
                cardB.scrollTop = dir > 0 ? 0 : cardB.scrollHeight;
                const kids = Array.from(cardB.children);
                cur = n;
                mark(n);
                gsap.set(to, { visibility: 'visible', zIndex: 2 });
                gsap.set(from, { visibility: 'visible', zIndex: 1 });
                timeline = gsap.timeline({
                  onComplete: () => {
                    gsap.set(from, { clearProps: 'visibility,zIndex' });
                    gsap.set(to, { clearProps: 'zIndex' });
                    gsap.set([cardA, cardB, ...kids], { clearProps: 'all' });
                    const queued = pendingHash ? hashSection(root) : null;
                    pendingHash = false;
                    const q = queued ? slides.indexOf(queued) : -1;
                    if (q >= 0 && q !== n) { busy = false; go(q, true); return; }
                    rest(n);
                    settle(n, true);
                    busy = false;
                    cool();
                  }
                });
                // Going forward, the outgoing card ends exactly at the CSS peek (theme.css
                // [data-behind]) so clearing GSAP props on complete does not pop. Going
                // back, it leaves the stack and keeps the deeper fall-away.
                const exit = dir === 1
                  ? { scale: PEEK_SCALE, rotateX: 0, rotateZ: 0, y: window.matchMedia(PHONE).matches ? PEEK_Y_PHONE : PEEK_Y, transformOrigin: '50% 0%', filter: `brightness(${PEEK_BRIGHTNESS})` }
                  : { scale: 0.78, rotateX: dir * 18, rotateZ: dir * -4, y: dir * -60, filter: 'brightness(.35)' };
                timeline
                  .to(cardA, { ...exit, duration: 0.7, ease: 'power3.inOut' }, 0)
                  .fromTo(cardB, { yPercent: dir * 120, rotateZ: dir * 6, scale: 0.95 }, { yPercent: 0, rotateZ: 0, scale: 1, duration: 0.75, ease: 'power4.out' }, 0.1)
                  .fromTo(kids, { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.45, ease: 'power2.out' }, 0.45);
              };

              const page = (delta: 1 | -1) => {
                if (busy || cooling) return;
                slides[cur].dispatchEvent(new CustomEvent('deckpage', { detail: { delta } }));
              };
              const dialogOpen = () => !!document.querySelector('dialog[open]');
              // A slide may consume a vertical wheel/swipe first (e.g. scrolling its own row)
              // by calling preventDefault on `deckscroll`; the deck moves only when it doesn't.
              const step = (dir: 1 | -1) => {
                if (dialogOpen() || busy || cooling) return;
                const ev = new CustomEvent('deckscroll', { detail: { delta: dir }, cancelable: true });
                if (!slides[cur].dispatchEvent(ev)) { cool(); return; }
                // A card taller than the screen (phones) scrolls through its own content before the deck moves.
                const inner = slides[cur].querySelector<HTMLElement>(':scope > .slide-inner');
                if (inner && inner.scrollHeight - inner.clientHeight > 2) {
                  const room = dir > 0 ? inner.scrollHeight - inner.clientHeight - inner.scrollTop : inner.scrollTop;
                  if (room > 2) {
                    inner.scrollBy({ top: dir * Math.min(room, inner.clientHeight * 0.6), behavior: 'smooth' });
                    cool();
                    return;
                  }
                }
                go(cur + dir);
              };

              // Hash on load: place the section without animating.
              mark(cur);
              rest(cur);
              root.dataset.deck = 'paged';
              if (announce) announce.textContent = '';

              observer = Observer.create({
                target: window,
                type: 'wheel,touch,pointer',
                wheelSpeed: -1,
                tolerance: 12,
                preventDefault: true,
                lockAxis: true,
                ignore: 'dialog, input, textarea, select, [contenteditable]',
                onUp: () => step(1),
                onDown: () => step(-1),
                onLeft: () => { if (!dialogOpen()) page(1); },
                onRight: () => { if (!dialogOpen()) page(-1); }
              });

              onKey = (e: KeyboardEvent) => {
                if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || dialogOpen() || isTyping(e.target)) return;
                const interactive = e.target instanceof HTMLElement && e.target.matches('a[href], button, summary, [role="button"]');
                if (e.key === ' ' && interactive) return;
                if (NEXT_KEYS.includes(e.key)) { e.preventDefault(); go(cur + 1, true); }
                else if (PREV_KEYS.includes(e.key)) { e.preventDefault(); go(cur - 1, true); }
                else if (e.key === 'ArrowLeft') page(-1);
                else if (e.key === 'ArrowRight') page(1);
              };
              window.addEventListener('keydown', onKey);

              // Like keys, a click is one deliberate step, so it skips the wheel cooldown.
              onPrev = () => go(cur - 1, true);
              onNext = () => go(cur + 1, true);
              prevButton?.addEventListener('click', onPrev);
              nextButton?.addEventListener('click', onNext);

              onHash = () => {
                const target = hashSection(root);
                const n = target ? slides.indexOf(target) : -1;
                if (busy) pendingHash = true;
                else if (n >= 0 && n !== cur) go(n, true);
              };
              window.addEventListener('hashchange', onHash);

              if (hashSection(root)) slides[cur].dispatchEvent(new CustomEvent('deckenter'));
            } catch (error) {
              console.error('paged deck failed', error);
              fail();
            }
            return () => {
              observer?.kill();
              timeline?.kill();
              window.clearTimeout(cooldown);
              if (onKey) window.removeEventListener('keydown', onKey);
              if (onHash) window.removeEventListener('hashchange', onHash);
              if (onPrev) prevButton?.removeEventListener('click', onPrev);
              if (onNext) nextButton?.removeEventListener('click', onNext);
              if (onWheel) window.removeEventListener('wheel', onWheel);
              clean();
            };
          });
        })
        .catch(error => {
          console.error('paged deck failed', error);
          fail();
        });

      return () => {
        disposed = true;
        revert?.();
      };
    },
    { scope: deck }
  );
}
