import { useEffect } from 'react';
import type { MouseEvent } from 'react';
import { useRouter } from '@tanstack/react-router';

const REDUCED = '(prefers-reduced-motion: reduce)';
const OVERLAY_CLASS = 'zoom-overlay';
const SAFETY_MS = 1500;
let safetyTimer: number | undefined;
/** True from the first click until the detail page has arrived (or the attempt failed). */
let inFlight = false;

function removeOverlays() {
  inFlight = false;
  window.clearTimeout(safetyTimer);
  document.querySelectorAll(`.${OVERLAY_CLASS}`).forEach(el => el.remove());
}

/** Fade the zoom overlay out once the detail page is on screen, then remove it. */
function fadeOutOverlays() {
  inFlight = false;
  window.clearTimeout(safetyTimer);
  document.querySelectorAll<HTMLElement>(`.${OVERLAY_CLASS}`).forEach(el => {
    el.style.transition = 'opacity 250ms ease';
    el.style.opacity = '0';
    window.setTimeout(() => el.remove(), 300);
  });
}

/**
 * Click handler for slide links. Expands a copy of the card to fill the
 * viewport, then navigates client-side. Modified clicks, non-primary buttons
 * and reduced motion fall through to the plain link. GSAP is loaded lazily.
 */
export function useZoomNavigate(): (event: MouseEvent<HTMLAnchorElement>, slug: string) => void {
  const router = useRouter();
  return (event, slug) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (inFlight) return;
    inFlight = true;
    if (window.matchMedia(REDUCED).matches) {
      void goTo(router, slug);
      return;
    }
    const card = event.currentTarget.closest<HTMLElement>('.project-card') ?? event.currentTarget;
    const rect = card.getBoundingClientRect();
    const accent = getComputedStyle(card).getPropertyValue('--accent').trim() || '#231F20';
    const overlay = document.createElement('div');
    overlay.className = OVERLAY_CLASS;
    overlay.setAttribute('aria-hidden', 'true');
    Object.assign(overlay.style, {
      position: 'fixed', zIndex: '1000', pointerEvents: 'none', background: accent,
      left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: '12px',
    });
    document.body.appendChild(overlay);
    safetyTimer = window.setTimeout(removeOverlays, SAFETY_MS);
    import('gsap')
      .then(({ gsap }) => new Promise<void>(resolve => {
        gsap.to(overlay, { left: 0, top: 0, width: '100vw', height: '100vh', borderRadius: 0, duration: 0.45, ease: 'power2.inOut', onComplete: () => resolve() });
      }))
      .then(() => goTo(router, slug))
      .catch(() => { removeOverlays(); void goTo(router, slug); });
  };
}

async function goTo(router: ReturnType<typeof useRouter>, slug: string) {
  // Record the slide in history first so browser Back returns to it, not the top.
  try { window.history.replaceState(window.history.state, '', `/#work-${slug}`); } catch { /* best effort */ }
  try {
    await router.navigate({ to: '/work/$slug/', params: { slug } });
  } catch {
    removeOverlays();
  }
}

/** On the detail page: focus the title and dissolve any zoom overlay. */
export function useZoomArrival(): void {
  useEffect(() => {
    document.getElementById('work-title')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    fadeOutOverlays();
  }, []);
}
