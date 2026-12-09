import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from '../Icon';
import { detectLanguage, languageNames, type LangPreference } from '../../lib/i18n';
import { site } from '../../lib/site';
import { usePortfolio } from './PortfolioContext';

export function Masthead() {
  return (
    <div className="masthead">
      <span className="place">{site.profile.location} <span className="quiet">/</span> <Clock /></span>
      <ConnectionStatus />
      <div className="page-controls">
        <LanguagePicker />
        <span className="control-divider" aria-hidden="true" />
        <ThemeToggle />
      </div>
    </div>
  );
}

function Clock() {
  const [time, setTime] = useState(site.profile.timeLabel);
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', { timeZone: site.profile.timezone, hour: '2-digit', minute: '2-digit' });
    const update = () => setTime(format.format(new Date()));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);
  return <time id="jakarta-time" aria-label="Local time">{time}</time>;
}

function ConnectionStatus() {
  const { ui, mounted } = usePortfolio();
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine !== false);
    update();
    addEventListener('online', update);
    addEventListener('offline', update);
    return () => { removeEventListener('online', update); removeEventListener('offline', update); };
  }, []);
  if (!mounted) return null;
  return <span className="connection-status" role="status" hidden={online}>{online ? '' : ui.offline}</span>;
}

const localeOptions: { value: LangPreference; label: string; lang?: string }[] = [
  { value: 'en', label: 'English', lang: 'en' },
  { value: 'id', label: 'Bahasa Indonesia', lang: 'id' },
  { value: 'zh', label: '简体中文', lang: 'zh-Hans' },
];

function LanguagePicker() {
  const { lang, preference, setPreference, ui, mounted } = usePortfolio();
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const order: LangPreference[] = ['auto', 'en', 'id', 'zh'];

  const close = (restore = false) => {
    setOpen(false);
    if (restore) toggle.current?.focus({ preventScroll: true });
  };
  const openMenu = () => {
    flushSync(() => setOpen(true));
    items.current[order.indexOf(preference)]?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => { if (!picker.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); };
  }, [open]);

  const onMenuKey = (event: React.KeyboardEvent) => {
    const buttons = items.current.filter(Boolean) as HTMLButtonElement[];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = ({ ArrowDown: (index + 1) % buttons.length, ArrowUp: (index - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 } as Record<string, number>)[event.key];
    if (next !== undefined) { event.preventDefault(); buttons[next].focus(); }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); }
  };
  const choose = (value: LangPreference) => { setPreference(value); close(true); };
  const check = <Icon name="check" />;
  // Before hydration finishes, keep the prerendered English labels.
  const browserLanguage = mounted ? `${ui.browserLanguage} · ${languageNames[detectLanguage()]}` : 'Browser language';

  return (
    <div className="language-picker" ref={picker}>
      <button
        type="button" className="language-toggle" id="language-toggle" ref={toggle}
        aria-haspopup="menu" aria-expanded={open} aria-controls="language-menu"
        aria-label={mounted ? `${ui.language}: ${languageNames[lang]}` : 'Language'}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); openMenu(); } }}
      >
        <Icon name="language" /><span id="current-language">{lang.toUpperCase()}</span><Icon name="chevron-down" />
      </button>
      <div className="language-menu" id="language-menu" role="menu" aria-label={ui.language} hidden={!open} onKeyDown={onMenuKey}>
        <span className="menu-heading" id="language-heading">{ui.language}</span>
        <button type="button" role="menuitemradio" aria-checked={preference === 'auto'} data-locale="auto" ref={el => { items.current[0] = el; }} onClick={() => choose('auto')}>
          <span><span id="auto-label">{ui.automatic}</span><small id="auto-language">{browserLanguage}</small></span>{check}
        </button>
        <div className="menu-divider" role="separator" />
        {localeOptions.map((option, i) => (
          <button
            key={option.value} type="button" role="menuitemradio" aria-checked={preference === option.value}
            data-locale={option.value} lang={option.lang} ref={el => { items.current[i + 1] = el; }} onClick={() => choose(option.value)}
          >
            <span>{option.label}</span>{check}
          </button>
        ))}
      </div>
    </div>
  );
}

type Theme = 'light' | 'dark';

function ThemeToggle() {
  const { ui, portrait } = usePortfolio();
  const root = typeof document === 'undefined' ? null : document.documentElement;
  // The prerender is dark; the stored theme is applied by an inline script before paint.
  // null until hydrated, so the first client render matches the prerendered labels.
  const [theme, setTheme] = useState<Theme | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const state = useRef<{ transition?: ViewTransition; request: number; requested?: Theme }>({ request: 0 });

  useEffect(() => { setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }, []);
  useEffect(() => {
    if (!theme) return;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#080808' : '#ffffff');
    portrait.current?.loadTheme(theme);
  }, [theme, portrait]);

  useEffect(() => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      state.current.transition?.skipTransition();
      document.documentElement.removeAttribute('data-theme-animating');
      document.documentElement.removeAttribute('data-theme-transition');
    };
    const onMotion = () => { if (reducedMotion.matches) stop(); };
    addEventListener('resize', stop);
    reducedMotion.addEventListener('change', onMotion);
    document.addEventListener('portfolio:before-style-change', stop);
    return () => {
      removeEventListener('resize', stop);
      reducedMotion.removeEventListener('change', onMotion);
      document.removeEventListener('portfolio:before-style-change', stop);
    };
  }, []);

  async function toggle() {
    if (!root) return;
    const s = state.current;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextTheme: Theme = (s.requested || root.dataset.theme) === 'dark' ? 'light' : 'dark';
    s.requested = nextTheme;
    const request = ++s.request;
    if (s.transition) {
      s.transition.skipTransition();
      await s.transition.finished.catch(() => {});
    }
    if (request !== s.request) return;
    root.removeAttribute('data-theme-animating');
    root.removeAttribute('data-theme-transition');
    s.transition = undefined;
    // Must update the DOM synchronously: it runs inside the view transition callback.
    const applyTheme = () => {
      root.dataset.theme = nextTheme;
      try { localStorage.setItem('ds.theme', nextTheme); } catch { /* storage unavailable */ }
      flushSync(() => setTheme(nextTheme));
    };
    if (!document.startViewTransition || reducedMotion) {
      applyTheme(); s.requested = undefined; return;
    }
    // Decode both snapshots before the first switch, including a cold cache.
    await Promise.all([portrait.current?.loadTheme('light'), portrait.current?.loadTheme('dark')]);
    if (request !== s.request) return;
    const box = button.current!.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    // Relative coordinates stay aligned with the browser's snapshot scale on Retina.
    root.style.setProperty('--theme-origin-x', (x / innerWidth * 100) + '%');
    root.style.setProperty('--theme-origin-y', (y / innerHeight * 100) + '%');
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--theme-radius', (radius / Math.hypot(innerWidth, innerHeight) * Math.SQRT2 * 100 + 1) + '%');
    portrait.current?.lookAt(x, y);
    root.dataset.themeTransition = nextTheme;
    let transition: ViewTransition | undefined;
    try {
      transition = document.startViewTransition(applyTheme);
      s.transition = transition;
      await transition.ready;
      if (request === s.request && root.hasAttribute('data-theme-transition')) root.dataset.themeAnimating = '';
      await transition.finished;
    } catch {
      // Theme switching remains usable if snapshots or pseudo-element animation fail.
      transition?.skipTransition();
      if (request === s.request) applyTheme();
    } finally {
      if (request === s.request) {
        root.removeAttribute('data-theme-animating');
        root.removeAttribute('data-theme-transition');
        s.transition = undefined;
        s.requested = undefined;
      }
    }
  }

  const label = theme === null ? 'Switch to dark mode' : theme === 'dark' ? ui.themeLight : ui.themeDark;
  return (
    <button type="button" className="theme-control" id="theme-toggle" ref={button} aria-label={label} aria-pressed={theme === 'dark'} onClick={toggle}>
      <Icon name="sun" size={18} className="theme-icon icon-sun" />
      <Icon name="moon" size={18} className="theme-icon icon-moon" />
      <span className="control-tooltip" id="theme-label">{theme === null ? 'Dark mode' : label}</span>
    </button>
  );
}
