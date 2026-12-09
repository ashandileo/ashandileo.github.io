import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { createCustomizerMorph } from '../../lib/customizer-morph';
import type { Reveals } from '../../lib/reveals';
import { usePortfolio } from './PortfolioContext';

const STORAGE_KEY = 'portfolio.creative-settings.v1';
type Settings = { heading: string; body: string; spacing: string; proportion: string; motion: string };
const defaults: Settings = { heading: 'bricolage', body: 'figtree', spacing: 'balanced', proportion: 'golden', motion: 'on' };

const fonts: [string, string][] = [
  ['instrument-serif', 'Instrument Serif'], ['geist', 'Geist'], ['newsreader', 'Newsreader'], ['instrument-sans', 'Instrument Sans'],
  ['bricolage', 'Bricolage Grotesque'], ['manrope', 'Manrope'], ['figtree', 'Figtree'], ['fraunces', 'Fraunces'], ['gentium', 'Gentium Plus'],
];
const pairings: [string, string][] = [
  ['custom', 'Custom'], ['instrument-serif/geist', 'Instrument Serif + Geist'], ['newsreader/instrument-sans', 'Newsreader + Instrument Sans'],
  ['bricolage/manrope', 'Bricolage Grotesque + Manrope'], ['instrument-serif/figtree', 'Instrument Serif + Figtree'], ['fraunces/geist', 'Fraunces + Geist'],
  ['newsreader/geist', 'Newsreader + Geist'], ['bricolage/figtree', 'Bricolage Grotesque + Figtree'], ['gentium/manrope', 'Gentium Plus + Manrope'],
];
const fontFamilies: Record<string, string> = { 'instrument-serif': 'Instrument Serif', newsreader: 'Newsreader', bricolage: 'Bricolage', fraunces: 'Fraunces', gentium: 'GentiumPlus', geist: 'Geist', 'instrument-sans': 'Instrument Sans', manrope: 'Manrope', figtree: 'Figtree' };
const fontIds = new Set(fonts.map(([id]) => id));
const allowed: Record<keyof Settings, Set<string>> = {
  heading: fontIds, body: fontIds,
  proportion: new Set(['current', 'golden']), motion: new Set(['on', 'off']), spacing: new Set(['compact', 'balanced', 'airy']),
};

function normalize(value: unknown): Settings {
  const input = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  return Object.fromEntries((Object.keys(defaults) as (keyof Settings)[]).map(key =>
    [key, allowed[key].has(input[key] as string) ? input[key] : defaults[key]])) as Settings;
}
function readSaved(): Settings {
  try { return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); } catch { return { ...defaults }; }
}
/** Style settings are attributes on <html>, read by CSS. */
function apply(settings: Settings) {
  const root = document.documentElement;
  root.dataset.headingFont = settings.heading;
  root.dataset.bodyFont = settings.body;
  root.dataset.spacing = settings.spacing;
  root.dataset.proportion = settings.proportion;
}

/** Apply saved choices before fonts are measured or text is split. */
export function loadCreativePreferences() { apply(readSaved()); }

const pairingFor = (s: Settings) => {
  const value = `${s.heading}/${s.body}`;
  return pairings.some(([id]) => id === value) ? value : 'custom';
};

/** Bottom editor shown in creative mode: live preview, explicit save, and a morphing panel. */
export function Customizer({ reveals }: { reveals: Reveals }) {
  const { creative } = usePortfolio();
  const [settings, setSettings] = useState<Settings>(readSaved);
  const [open, setOpenState] = useState(false);
  const [status, setStatus] = useState('');
  const [reducedMotion, setReducedMotion] = useState(false);
  const settingsRef = useRef(settings);
  const toolbar = useRef<HTMLElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const surface = useRef<SVGSVGElement>(null);
  const surfaceBody = useRef<SVGRectElement>(null);
  const morph = useRef<ReturnType<typeof createCustomizerMorph> | null>(null);
  const selects = useRef(new Set<() => void>());
  const statusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const media = useRef<MediaQueryList | null>(null);

  const closeSelects = () => selects.current.forEach(close => close());

  const setOpen = useCallback((next: boolean) => {
    const wasOpen = shell.current?.classList.contains('is-open');
    const restoreFocus = !next && panel.current?.contains(document.activeElement);
    // Opening must render (un-inert the panel) before it can take focus; closing can be async,
    // which also lets effects close the panel without flushing mid-render.
    if (next) flushSync(() => setOpenState(true)); else setOpenState(false);
    document.documentElement.classList.toggle('creative-settings-open', next);
    morph.current?.setOpen(next);
    if (!next) closeSelects();
    if (next && !wasOpen) panel.current?.focus({ preventScroll: true });
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  }, []);

  const announce = (message: string) => {
    clearTimeout(statusTimer.current);
    setStatus(message);
    statusTimer.current = setTimeout(() => setStatus(''), 1800);
  };

  // Live preview: restyle the page without replaying its entrance.
  const revision = useRef(0);
  const transition = useRef<ViewTransition | undefined>(undefined);
  async function preview(next: Settings) {
    const motionQuery = media.current!;
    const enableEntrance = settingsRef.current.motion !== 'on' && next.motion === 'on';
    settingsRef.current = next;
    if (next.motion !== 'on') morph.current?.setOpen(Boolean(shell.current?.classList.contains('is-open')), true);
    setSettings(next);
    const current = ++revision.current;
    setStatus('');
    document.dispatchEvent(new Event('portfolio:before-style-change'));
    reveals.finish();
    let fontTimer: ReturnType<typeof setTimeout> | undefined;
    const results = await Promise.race([
      Promise.allSettled([next.heading, next.body].map(font => document.fonts.load(`16px ${fontFamilies[font]}`))),
      new Promise<null>(resolve => { fontTimer = setTimeout(() => resolve(null), 3000); }),
    ]);
    clearTimeout(fontTimer);
    if (current !== revision.current) return;
    const update = () => { apply(next); reveals.setEnabled(next.motion === 'on', enableEntrance); };
    transition.current?.skipTransition();
    if (document.startViewTransition && !motionQuery.matches && !enableEntrance) {
      transition.current = document.startViewTransition(update);
      transition.current.finished.catch(() => {});
    } else update();
    if (!results || results.some(result => result.status === 'rejected')) announce('Font unavailable. Using fallback.');
  }

  const change = (key: keyof Settings | 'pairing', value: string) => {
    let next = { ...settingsRef.current };
    if (key === 'pairing') {
      if (value !== 'custom') { const [heading, body] = value.split('/'); next = { ...next, heading, body }; }
    } else next = { ...next, [key]: value };
    preview(normalize(next));
  };

  // Morph, motion preference, and global dismissal.
  useLayoutEffect(() => {
    const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
    media.current = motionQuery;
    morph.current = createCustomizerMorph({
      toolbar: toolbar.current, shell: shell.current, panel: panel.current, surface: surface.current, body: surfaceBody.current,
      reducedMotion: motionQuery, motionEnabled: () => settingsRef.current.motion === 'on',
    });
    const syncMotion = () => {
      setReducedMotion(motionQuery.matches);
      reveals.setEnabled(settingsRef.current.motion === 'on');
    };
    motionQuery.addEventListener('change', syncMotion);
    syncMotion();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!toolbar.current?.contains(target) && !target.closest?.('.style-select-menu')) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !(event.target as Element).closest?.('.style-select-menu') && trigger.current?.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        trigger.current.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    addEventListener('keydown', onKeyDown);
    return () => {
      morph.current?.dispose();
      morph.current = null;
      motionQuery.removeEventListener('change', syncMotion);
      document.removeEventListener('pointerdown', onPointerDown);
      removeEventListener('keydown', onKeyDown);
    };
  }, [reveals, setOpen]);

  // Slide the toolbar in and out with creative mode.
  const entrance = useRef<{ animation?: Animation; frame: number; first: boolean }>({ frame: 0, first: true });
  useEffect(() => {
    const bar = toolbar.current!, box = shell.current!;
    const e = entrance.current;
    const active = creative;
    const wasHidden = bar.hidden;
    const currentBottom = getComputedStyle(bar).bottom;
    e.animation?.cancel();
    cancelAnimationFrame(e.frame);
    bar.inert = !active;
    if (!active) setOpen(false);
    if (!active && wasHidden) return;
    bar.hidden = false;
    box.hidden = false;
    const restingBottom = getComputedStyle(bar).bottom;
    const belowScreen = `${-bar.offsetHeight - 24}px`;
    if (media.current!.matches || settingsRef.current.motion !== 'on') {
      bar.hidden = !active;
      box.hidden = !active;
      morph.current?.sync();
      return;
    }
    const animation = bar.animate([
      { bottom: wasHidden ? belowScreen : currentBottom },
      { bottom: active ? restingBottom : belowScreen },
    ], { duration: active ? 380 : 260, easing: active ? 'cubic-bezier(.22,1,.36,1)' : 'cubic-bezier(.4,0,1,1)', fill: 'both' });
    e.animation = animation;
    // The surface is fixed to the viewport: follow the moving toolbar.
    const follow = () => {
      morph.current?.sync();
      if (e.animation === animation) e.frame = requestAnimationFrame(follow);
    };
    follow();
    animation.finished.then(() => {
      if (e.animation !== animation) return;
      cancelAnimationFrame(e.frame);
      bar.hidden = !active;
      box.hidden = !active;
      e.animation = undefined;
      animation.cancel();
      morph.current?.sync();
    }).catch(() => {});
  }, [creative, setOpen]);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settingsRef.current));
      clearTimeout(statusTimer.current);
      setStatus('');
      setOpen(false);
    } catch { announce('Could not save on this device.'); }
  };
  const reset = () => {
    let savedReset = true;
    try { localStorage.removeItem(STORAGE_KEY); } catch { savedReset = false; }
    settingsRef.current = { ...defaults };
    preview({ ...defaults });
    announce(savedReset ? 'Reset' : 'Reset for this visit only.');
  };

  const group = (index: number) => ({ className: 'creative-reveal-group', style: { '--reveal-index': index } as CSSProperties });
  const radio = (name: keyof Settings, value: string, label: string, extra: Record<string, string> = {}) => (
    <label><input type="radio" name={name} value={value} checked={settings[name] === value} onChange={() => change(name, value)} {...extra} /><span>{label}</span></label>
  );

  return (
    <aside id="portfolio-style" aria-label="Style controls" ref={toolbar} hidden>
      <div className={`creative-customizer has-morph${open ? ' is-open' : ''}`} ref={shell} hidden>
        <svg className="creative-customizer-surface" aria-hidden="true" ref={surface}><rect className="style-surface-body" ref={surfaceBody} /></svg>
        <button
          type="button" className="creative-customizer-trigger" ref={trigger} aria-expanded={open} aria-controls="creative-customizer-panel"
          tabIndex={open ? -1 : 0} onClick={() => setOpen(!open)}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 7h10M18 7h2M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM4 17h2M10 17h10M6 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" /></svg>
          <span>Style</span>
        </button>
        <section className="creative-customizer-panel" id="creative-customizer-panel" ref={panel} aria-label="Creative style settings" aria-hidden={!open} inert={!open} tabIndex={-1}>
          <header className="creative-reveal-group" style={group(0).style}>
            <div><strong>Style</strong><small>Make this space your own</small></div>
            <button type="button" className="creative-customizer-close" aria-label="Close style settings" onClick={() => setOpen(false)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </header>
          <form onSubmit={save}>
            <div className="creative-fields">
              <StyleSelect group={group(1)} name="pairing" labelClass="creative-pairing" label="Font pairing" options={pairings} value={pairingFor(settings)} onChange={v => change('pairing', v)} registry={selects.current} />
              <StyleSelect group={group(2)} name="heading" label="Heading font" options={fonts} value={settings.heading} onChange={v => change('heading', v)} registry={selects.current} />
              <StyleSelect group={group(3)} name="body" label="Body font" options={fonts} value={settings.body} onChange={v => change('body', v)} registry={selects.current} />
              <fieldset {...group(4)}><legend>Type scale</legend><div className="creative-segments creative-segments--two">
                {radio('proportion', 'current', 'Standard', { 'data-design': 'current' })}
                {radio('proportion', 'golden', 'Golden', { 'data-design': 'golden' })}
              </div></fieldset>
              <fieldset {...group(5)}><legend>Spacing</legend><div className="creative-segments">
                {radio('spacing', 'compact', 'Compact')}
                {radio('spacing', 'balanced', 'Balanced')}
                {radio('spacing', 'airy', 'Airy')}
              </div></fieldset>
              <fieldset {...group(6)}><legend>Motion</legend><div className="creative-segments creative-segments--two">
                {radio('motion', 'off', 'Off', { 'data-motion': 'original' })}
                {radio('motion', 'on', 'On', { 'data-motion': 'on' })}
              </div><small className="creative-motion-hint" hidden={!reducedMotion}>Reduced motion follows your device setting.</small></fieldset>
            </div>
            <div className="creative-customizer-actions creative-reveal-group" style={group(7).style}>
              <button type="button" data-customizer-reset="" onClick={reset}>Reset</button>
              <output aria-live="polite">{status}</output>
              <button type="submit" className="creative-save">Save</button>
            </div>
          </form>
        </section>
      </div>
    </aside>
  );
}

const supportsPopover = () => typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';

/**
 * Styled single-select with keyboard-accessible options. The hidden native <select>
 * stays as the form value; without the Popover API the native control is shown instead.
 */
function StyleSelect({ group, name, label, labelClass, options, value, onChange, registry }: {
  group: { className: string; style: CSSProperties };
  name: string; label: string; labelClass?: string; options: [string, string][]; value: string;
  onChange(value: string): void; registry: Set<() => void>;
}) {
  const id = `style-options-${name}`;
  const [enhanced] = useState(supportsPopover);
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const search = useRef({ text: '', last: 0 });
  const selectedIndex = Math.max(0, options.findIndex(([v]) => v === value));
  const selectedLabel = options[selectedIndex][1];

  const close = useCallback(() => { if (menu.current?.matches(':popover-open')) menu.current.hidePopover(); }, []);
  useEffect(() => {
    registry.add(close);
    addEventListener('resize', close);
    const element = menu.current;
    const onToggle = () => setExpanded(Boolean(element?.matches(':popover-open')));
    element?.addEventListener('toggle', onToggle);
    return () => { registry.delete(close); removeEventListener('resize', close); element?.removeEventListener('toggle', onToggle); };
  }, [registry, close]);

  const highlight = (index: number) => {
    const next = Math.max(0, Math.min(options.length - 1, index));
    setActive(next);
    items.current[next]?.scrollIntoView({ block: 'nearest' });
  };
  const choose = (index: number) => {
    menu.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
    onChange(options[index][0]);
  };
  const open = () => {
    const m = menu.current!, rect = trigger.current!.getBoundingClientRect();
    m.style.width = `${Math.min(rect.width, innerWidth - 24)}px`;
    m.showPopover();
    const below = innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const openBelow = below >= Math.min(m.scrollHeight, 260) || below >= above;
    m.style.maxHeight = `${Math.max(80, Math.min(280, openBelow ? below : above))}px`;
    m.style.left = `${Math.max(12, Math.min(rect.left, innerWidth - m.offsetWidth - 12))}px`;
    m.style.top = `${openBelow ? rect.bottom + 6 : Math.max(12, rect.top - m.offsetHeight - 6)}px`;
    highlight(selectedIndex);
    m.focus({ preventScroll: true });
  };
  const onMenuKey = (event: React.KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) event.preventDefault();
    if (event.key === 'ArrowDown') highlight(active + 1);
    else if (event.key === 'ArrowUp') highlight(active - 1);
    else if (event.key === 'Home') highlight(0);
    else if (event.key === 'End') highlight(options.length - 1);
    else if (event.key === 'Enter' || event.key === ' ') choose(active);
    else if (event.key === 'Escape' || event.key === 'Tab') { menu.current?.hidePopover(); trigger.current?.focus({ preventScroll: true }); }
    else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const s = search.current;
      s.text = performance.now() - s.last > 600 ? event.key : s.text + event.key;
      s.last = performance.now();
      const match = options.findIndex(([, text]) => text.toLowerCase().startsWith(s.text.toLowerCase()));
      if (match >= 0) highlight(match);
    }
  };

  const select = (
    <select
      name={name} value={value} onChange={event => onChange(event.target.value)}
      {...(enhanced ? { hidden: true, tabIndex: -1, 'aria-hidden': true } : {})}
    >
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );
  const labelElement = <label className={labelClass}><span>{label}</span>{select}</label>;
  if (!enhanced) return <div {...group}>{labelElement}</div>;

  return (
    <div className={`style-select ${group.className}`} style={group.style}>
      {labelElement}
      <button
        type="button" className="style-select-trigger" ref={trigger} aria-haspopup="listbox" aria-expanded={expanded}
        aria-controls={id} aria-label={`${label}: ${selectedLabel}`}
        onClick={() => (menu.current?.matches(':popover-open') ? menu.current.hidePopover() : open())}
        onKeyDown={event => { if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); open(); } }}
      >
        <span>{selectedLabel}</span>
      </button>
      {createPortal(
        <div
          className="style-select-menu" id={id} ref={menu} popover="auto" role="listbox" aria-label={label} tabIndex={-1}
          aria-activedescendant={`${id}-${active}`} onKeyDown={onMenuKey}
        >
          {options.map(([v, text], i) => (
            <div
              key={v} id={`${id}-${i}`} ref={el => { items.current[i] = el; }}
              className={`style-select-option${i === active ? ' is-active' : ''}`} role="option" aria-selected={i === selectedIndex}
              onClick={() => choose(i)}
            >{text}</div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}
