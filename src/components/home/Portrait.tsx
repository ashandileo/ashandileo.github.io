import { useEffect, useRef } from 'react';
import { site } from '../../lib/site';
import { usePortfolio, type PortraitApi } from './PortfolioContext';
import { FallbackImage } from './FallbackImage';

type Pose = { name: string; x: number; y: number };
const center: Pose = { name: 'center', x: 50, y: 50 };
// Nine registered sprite frames: neutral plus eight directions around the portrait.
const directions: Pose[] = [
  { name: 'right', x: 100, y: 50 }, { name: 'down-right', x: 100, y: 100 },
  { name: 'down', x: 50, y: 100 }, { name: 'down-left', x: 0, y: 100 },
  { name: 'left', x: 0, y: 50 }, { name: 'up-left', x: 0, y: 0 },
  { name: 'up', x: 50, y: 0 }, { name: 'up-right', x: 100, y: 0 },
];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const sectorFor = (angle: number) => (Math.round(angle / (Math.PI / 4)) + 8) % 8;

/**
 * Pointer tracking runs outside React state: it updates CSS variables and sprite
 * classes on every animation frame, which would be wasteful as re-renders.
 */
export function Portrait() {
  const { portrait: api } = usePortfolio();
  const figure = useRef<HTMLElement>(null);

  useEffect(() => {
    const portrait = figure.current!;
    const root = document.documentElement;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    let visible = true;
    let frame = 0;
    let pointer = { x: 0, y: 0 };
    let currentSector: number | null = null;
    const loads = new Map<string, { src: string; ready: Promise<void> }>();

    function loadTheme(theme: 'light' | 'dark') {
      // Use the same URL as the rendered image so the browser cache is reused.
      const fallback = portrait.querySelector<HTMLImageElement>(`.portrait-${theme} .portrait-fallback`)!;
      const src = fallback.currentSrc || fallback.src;
      const existing = loads.get(theme);
      if (existing?.src === src) return existing.ready;
      const image = new Image();
      image.src = src;
      const entry = {
        src,
        ready: image.decode().then(() => {
          if (loads.get(theme) !== entry) return;
          const layer = portrait.querySelector<HTMLElement>(`.portrait-${theme}`)!;
          const sprites = layer.querySelectorAll<HTMLElement>('.portrait-sprite');
          sprites.forEach(sprite => {
            sprite.style.transition = 'none';
            sprite.style.backgroundImage = `url("${src}")`;
          });
          layer.dataset.ready = 'true';
          requestAnimationFrame(() => requestAnimationFrame(() => sprites.forEach(sprite => sprite.style.removeProperty('transition'))));
        }).catch(() => { if (loads.get(theme) === entry) loads.delete(theme); }),
      };
      loads.set(theme, entry);
      return entry.ready;
    }

    function setFrame(pose: Pose) {
      if (portrait.dataset.gaze === pose.name) return;
      portrait.dataset.gaze = pose.name;
      portrait.querySelectorAll('.portrait-theme').forEach(layer => {
        const active = layer.querySelector<HTMLElement>('.portrait-sprite.is-active')!;
        const next = layer.querySelector<HTMLElement>('.portrait-sprite:not(.is-active)')!;
        next.style.setProperty('--frame-x', pose.x + '%');
        next.style.setProperty('--frame-y', pose.y + '%');
        next.classList.add('is-active');
        active.classList.remove('is-active');
      });
    }

    function reset() {
      if (root.hasAttribute('data-theme-transition')) return;
      cancelAnimationFrame(frame);
      frame = 0;
      currentSector = null;
      setFrame(center);
      portrait.style.setProperty('--gaze-pitch', '0deg');
      portrait.style.setProperty('--gaze-yaw', '0deg');
    }

    const portraitApi: PortraitApi = {
      loadTheme,
      lookAt(x, y) {
        cancelAnimationFrame(frame);
        frame = 0;
        if (reducedMotion.matches) return;
        const rect = portrait.getBoundingClientRect();
        currentSector = sectorFor(Math.atan2(y - rect.top - rect.height / 2, x - rect.left - rect.width / 2));
        setFrame(directions[currentSector]);
      },
      reset,
    };
    api.current = portraitApi;

    const onPointerMove = (event: PointerEvent) => {
      const dialog = document.getElementById('book-dialog') as HTMLDialogElement | null;
      if (site.profile.portraitMode === 'image' || root.hasAttribute('data-theme-transition') || !visible || !finePointer.matches || reducedMotion.matches || dialog?.open || event.pointerType === 'touch') return;
      pointer = { x: event.clientX, y: event.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = portrait.getBoundingClientRect();
        const x = pointer.x - (rect.left + rect.width / 2);
        const y = pointer.y - (rect.top + rect.height / 2);
        if (Math.hypot(x, y) < 42) { reset(); return; }
        const angle = Math.atan2(y, x);
        // A small angular dead band avoids flicker between adjacent frames.
        const previousAngle = currentSector === null ? 0 : currentSector * Math.PI / 4;
        const delta = Math.abs(Math.atan2(Math.sin(angle - previousAngle), Math.cos(angle - previousAngle)));
        if (currentSector === null || delta > Math.PI / 8 + .055) currentSector = sectorFor(angle);
        setFrame(directions[currentSector]);
        portrait.style.setProperty('--gaze-pitch', clamp(-y / 95, -3, 3) + 'deg');
        portrait.style.setProperty('--gaze-yaw', clamp(x / 110, -3, 3) + 'deg');
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      portrait.parentElement!.classList.toggle('is-visible', visible);
      if (!visible) reset();
    });
    observer.observe(portrait);
    addEventListener('pointermove', onPointerMove, { passive: true });
    addEventListener('blur', reset);
    root.addEventListener('mouseleave', reset);
    finePointer.addEventListener('change', reset);
    reducedMotion.addEventListener('change', reset);
    // Current theme first (it is on screen), then the other one for an instant switch.
    const current = root.dataset.theme === 'light' ? 'light' : 'dark';
    loadTheme(current);
    loadTheme(current === 'dark' ? 'light' : 'dark');

    return () => {
      if (api.current === portraitApi) api.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener('pointermove', onPointerMove);
      removeEventListener('blur', reset);
      root.removeEventListener('mouseleave', reset);
      finePointer.removeEventListener('change', reset);
      reducedMotion.removeEventListener('change', reset);
    };
  }, [api]);

  const layer = (theme: 'light' | 'dark') => (
    <div className={`portrait-theme portrait-${theme}`} aria-hidden="true">
      <FallbackImage
        src={theme === 'light' ? site.profile.portrait : site.profile.portraitDark}
        sizes="(max-width: 680px) 336px, 360px" width={1254} height={1254} alt=""
        className="portrait-fallback" decoding="async"
        {...(theme === 'light' ? { fetchPriority: 'high' as const } : {})}
      />
      <span className="portrait-sprite is-active" data-layer="a" />
      <span className="portrait-sprite" data-layer="b" />
    </div>
  );

  return (
    <figure className="portrait" id="portrait" ref={figure} data-gaze="center" role="img" aria-label={`Portrait of ${site.profile.name}, following the cursor`}>
      {layer('light')}
      {layer('dark')}
    </figure>
  );
}
