import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { usePortfolio } from '../shared/PortfolioContext';

type Entry = { id: string; label: string; swatch: string };

const read = (): Entry[] =>
  Array.from(document.querySelectorAll<HTMLElement>('#main > [data-slide]')).map(s => {
    const labelId = s.getAttribute('aria-labelledby');
    const title = (labelId && document.getElementById(labelId)) || s.querySelector('.slide-title, h1, h2');
    const card = s.querySelector<HTMLElement>('.slide-inner, .project-card');
    return {
      id: s.id,
      label: title?.textContent?.replace(/\s+/g, ' ').trim() ?? s.id,
      swatch: card ? getComputedStyle(card).backgroundColor : 'currentColor'
    };
  });

/**
 * Section rail on the right edge (paged mode only). The dots mark progress;
 * hovering or focusing the rail opens a list of every section, and a click
 * jumps straight there through the hash, which usePagedDeck animates.
 */
const SCALE = 0.2;
const SHEET_SCALE = 0.42;
const SWIPE_CLOSE = 80;

/** A static, non-interactive copy of a slide, sized like the viewport. */
const snapshot = (id: string): HTMLElement | null => {
  const slide = document.getElementById(id);
  if (!slide) return null;
  const clone = slide.cloneNode(true) as HTMLElement;
  [clone, ...Array.from(clone.querySelectorAll<HTMLElement>('*'))].forEach(el => {
    el.removeAttribute('id');
    el.removeAttribute('data-active');
    el.removeAttribute('data-behind');
    el.removeAttribute('aria-hidden');
    el.removeAttribute('inert');
    el.removeAttribute('tabindex');
  });
  // Drop GSAP leftovers on the card so the copy shows it at rest.
  const card = clone.querySelector<HTMLElement>('.slide-inner, .project-card');
  [card, ...(card ? Array.from(card.children) : [])].forEach(el => el instanceof HTMLElement && el.removeAttribute('style'));
  clone.style.visibility = 'visible';
  clone.style.removeProperty('z-index');
  return clone;
};

export function DeckIndex({ count }: { count: number }) {
  const { ui, lang } = usePortfolio();
  const [entries, setEntries] = useState<Entry[]>([]);
  const nav = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<{ id: string; top: number; right: number } | null>(null);
  // Last spot, kept after close so the preview slides out where it was instead of jumping.
  const [glide, setGlide] = useState(false);
  const last = useRef({ top: 0, right: 280 });
  if (preview) last.current = { top: preview.top, right: preview.right };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    el.replaceChildren();
    const clone = preview && snapshot(preview.id);
    if (clone) el.append(clone);
  }, [preview?.id, lang]);

  const show = (id: string, target: HTMLElement) => {
    if (!id || window.matchMedia('(hover: none)').matches) return;
    const r = target.getBoundingClientRect();
    // Labels may still be expanding, so place the preview past the widest one at full size.
    const dot = target.querySelector('i')?.getBoundingClientRect();
    const widest = Math.max(...Array.from(nav.current?.querySelectorAll<HTMLElement>('.deck-index-label') ?? []).map(l => l.scrollWidth));
    const right = window.innerWidth - (dot?.left ?? r.left) + widest + 24 + 12 + 12;
    // Only glide between items once the preview is already out; a fresh open slides in from the rail.
    setGlide(preview !== null);
    setPreview({ id, top: r.top + r.height / 2, right });
  };

  // Phone: the dots open a bottom sheet with a thumbnail of every section.
  const sheet = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLOListElement>(null);
  const [activeId, setActiveId] = useState('');
  const drag = useRef<{ y: number; dy: number } | null>(null);

  const openSheet = () => {
    const d = sheet.current;
    if (!d || d.open) return;
    setEntries(read());
    setActiveId(document.querySelector<HTMLElement>('#main > [data-slide][data-active]')?.id ?? '');
    d.showModal();
    grid.current?.querySelectorAll<HTMLElement>('[data-thumb]').forEach(el => {
      const clone = snapshot(el.dataset.thumb!);
      el.replaceChildren(...(clone ? [clone] : []));
    });
    grid.current?.querySelector<HTMLElement>('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  };
  const closeSheet = () => sheet.current?.close();
  const onSheetClose = () => {
    if (sheet.current) sheet.current.style.removeProperty('translate');
    grid.current?.querySelectorAll<HTMLElement>('[data-thumb]').forEach(el => el.replaceChildren());
  };

  // Swipe the handle down to close.
  const onTouchStart = (e: TouchEvent) => { drag.current = { y: e.touches[0].clientY, dy: 0 }; };
  const onTouchMove = (e: TouchEvent) => {
    if (!drag.current || !sheet.current) return;
    drag.current.dy = Math.max(0, e.touches[0].clientY - drag.current.y);
    sheet.current.style.transition = 'none';
    sheet.current.style.translate = `0 ${drag.current.dy}px`;
  };
  const onTouchEnd = () => {
    const d = sheet.current;
    if (!d || !drag.current) return;
    d.style.removeProperty('transition');
    if (drag.current.dy > SWIPE_CLOSE) closeSheet();
    else d.style.removeProperty('translate');
    drag.current = null;
  };

  useEffect(() => {
    // Wait a frame so translated titles are in the DOM.
    const raf = requestAnimationFrame(() => setEntries(read()));
    return () => cancelAnimationFrame(raf);
  }, [lang]);

  const items: Entry[] = entries.length ? entries : Array.from({ length: count }, () => ({ id: '', label: '', swatch: '' }));

  return (
    <>
    <nav className="deck-dots" aria-label={ui.sectionNav} ref={nav} onMouseLeave={() => setPreview(null)} onBlur={e => { if (!nav.current?.contains(e.relatedTarget as Node)) setPreview(null); }}>
      <ol>
        {items.map((e, i) => (
          <li key={e.id || i}>
            <a href={e.id ? `#${e.id}` : undefined} tabIndex={e.id ? undefined : -1} onMouseEnter={ev => show(e.id, ev.currentTarget)} onFocus={ev => show(e.id, ev.currentTarget)} onClick={() => setPreview(null)}>
              <span className="deck-index-label">
                <span className="deck-index-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="deck-index-swatch" style={{ background: e.swatch }} aria-hidden="true" />
                {e.label}
              </span>
              <i aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
      <button type="button" className="deck-index-open" aria-label={ui.allSections} aria-haspopup="dialog" onClick={openSheet}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
    </nav>
    <dialog
      ref={sheet}
      className="deck-sheet"
      aria-labelledby="deck-sheet-title"
      onClose={onSheetClose}
      onClick={e => { if (e.target === e.currentTarget) closeSheet(); }}
    >
      <div className="deck-sheet-head" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
        <span className="deck-sheet-handle" aria-hidden="true" />
        <h2 id="deck-sheet-title">{ui.allSections}</h2>
        <button type="button" className="deck-sheet-close" aria-label={ui.close} onClick={closeSheet}>✕</button>
      </div>
      <ol className="deck-sheet-grid" ref={grid}>
        {items.map((e, i) => (
          <li key={e.id || i}>
            <a href={e.id ? `#${e.id}` : undefined} aria-current={e.id && e.id === activeId ? 'true' : undefined} onClick={closeSheet}>
              <span className="deck-sheet-thumb" aria-hidden="true" style={{ height: `calc(100vh * ${SHEET_SCALE})` }}>
                <span className="deck deck-preview-stage" data-deck="paged" data-thumb={e.id} style={{ transform: `scale(${SHEET_SCALE})` }} />
              </span>
              <span className="deck-sheet-label"><span className="deck-index-num">{String(i + 1).padStart(2, '0')}</span>{e.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </dialog>
    <div
      ref={box}
      className="deck-preview"
      aria-hidden="true"
      inert
      data-open={preview ? '' : undefined}
      data-glide={glide ? '' : undefined}
      style={{
        top: last.current.top,
        right: last.current.right,
        width: `calc(100vw * ${SCALE})`,
        height: `calc(100vh * ${SCALE})`
      }}
    >
      <div ref={stage} className="deck deck-preview-stage" data-deck="paged" style={{ transform: `scale(${SCALE})` }} />
    </div>
    </>
  );
}
