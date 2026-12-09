import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  copyFor, detectLanguage, readLanguagePreference, saveLanguagePreference, uiStrings,
  type Lang, type LangPreference, type UiStrings,
} from '../../lib/i18n';
import { locales } from '../../lib/site';
import type { Reveals } from '../../lib/reveals';

export type PortraitApi = {
  loadTheme(theme: 'light' | 'dark'): Promise<void>;
  /** Turn the portrait toward a viewport point (used by the theme transition). */
  lookAt(x: number, y: number): void;
  reset(): void;
};

type Portfolio = {
  lang: Lang;
  /** Index into translated content arrays (same order as `locales`). */
  langIndex: number;
  preference: LangPreference;
  setPreference(value: LangPreference): void;
  /** Authored HTML for a copy key in the current language. */
  t(key: string): string;
  ui: UiStrings;
  creative: boolean;
  setCreative(value: boolean): void;
  reveals: Reveals | null;
  setReveals(value: Reveals | null): void;
  /**
   * Register a callback that restores DOM owned by imperative animations (text splits)
   * before React writes new content into it. Returns an unregister function.
   */
  onBeforeContentChange(fn: () => void): () => void;
  /** Run every registered restore callback now. */
  beforeContentChange(): void;
  portrait: RefObject<PortraitApi | null>;
  /** Live body-type measurements shown in the "Room to read" note (null until creative mode opens). */
  typeMetrics: TypeMetrics | null;
  setTypeMetrics(value: TypeMetrics | null): void;
  /** True after hydration; client-only UI renders from then on. */
  mounted: boolean;
};

export type TypeMetrics = { size: number; leading: number };

const Context = createContext<Portfolio | null>(null);

export function usePortfolio() {
  const value = useContext(Context);
  if (!value) throw new Error('usePortfolio must be used inside <PortfolioProvider>');
  return value;
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  // The prerendered HTML is English; the visitor's language applies after hydration.
  const [lang, setLang] = useState<Lang>('en');
  const [preference, setPreferenceState] = useState<LangPreference>('auto');
  const [creative, setCreative] = useState(false);
  const [reveals, setReveals] = useState<Reveals | null>(null);
  const [mounted, setMounted] = useState(false);
  const [typeMetrics, setTypeMetrics] = useState<TypeMetrics | null>(null);
  const restorers = useRef(new Set<() => void>());
  const portrait = useRef<PortraitApi | null>(null);

  const beforeContentChange = useCallback(() => restorers.current.forEach(fn => fn()), []);
  const onBeforeContentChange = useCallback((fn: () => void) => {
    restorers.current.add(fn);
    return () => { restorers.current.delete(fn); };
  }, []);

  const langRef = useRef<Lang>('en');
  const revealsRef = useRef<Reveals | null>(null);
  revealsRef.current = reveals;

  const applyLanguage = useCallback((next: Lang) => {
    if (langRef.current === next) return;
    beforeContentChange();
    langRef.current = next;
    setLang(next);
  }, [beforeContentChange]);

  const setPreference = useCallback((value: LangPreference) => {
    saveLanguagePreference(value);
    setPreferenceState(value);
    // Splits are layout snapshots: restore them before the copy changes, then observe again.
    beforeContentChange();
    applyLanguage(value === 'auto' ? detectLanguage() : value);
    requestAnimationFrame(() => revealsRef.current?.refresh());
  }, [applyLanguage, beforeContentChange]);

  useEffect(() => {
    setMounted(true);
    const saved = readLanguagePreference();
    setPreferenceState(saved);
    applyLanguage(saved === 'auto' ? detectLanguage() : saved);
  }, [applyLanguage]);

  // Follow browser language changes while on "Automatic".
  useEffect(() => {
    if (preference !== 'auto') return;
    const onChange = () => applyLanguage(detectLanguage());
    addEventListener('languagechange', onChange);
    return () => removeEventListener('languagechange', onChange);
  }, [preference, applyLanguage]);

  // <html lang> drives CSS and assistive tech; re-split text once the new copy is in the DOM.
  useEffect(() => {
    document.documentElement.lang = lang;
    reveals?.refresh();
  }, [lang, reveals]);

  const value = useMemo<Portfolio>(() => ({
    lang,
    langIndex: Math.max(0, locales.indexOf(lang)),
    preference,
    setPreference,
    t: key => copyFor(lang, key),
    ui: uiStrings[lang],
    creative,
    setCreative,
    reveals,
    setReveals,
    onBeforeContentChange,
    beforeContentChange,
    portrait,
    typeMetrics,
    setTypeMetrics,
    mounted,
  }), [lang, preference, setPreference, creative, reveals, onBeforeContentChange, beforeContentChange, typeMetrics, mounted]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** Element whose content is authored HTML from content/site.json (escaped at build). */
type HtmlTag = 'span' | 'p' | 'h2' | 'h3' | 'li' | 'a' | 'div';
export function Html({ as: Tag = 'span', html, ...rest }: { as?: HtmlTag; html: string } & Record<string, unknown>) {
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Translated copy for `k` in the current language. */
export function Copy({ k, as = 'span', ...rest }: { k: string; as?: HtmlTag } & Record<string, unknown>) {
  const { t } = usePortfolio();
  return <Html as={as} html={t(k)} {...rest} />;
}
