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
