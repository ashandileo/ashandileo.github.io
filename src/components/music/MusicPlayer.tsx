import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { detectLanguage, isLang, readLanguagePreference, uiStrings, type Lang } from '../../lib/i18n';
import { activeLine, formatTime, pool, shuffled, type Track } from '../../lib/music';
import { useYouTubePlayer } from './useYouTubePlayer';

type View = 'bar' | 'lyrics' | 'hidden';

/** Follows <html lang>, which the home page updates when the visitor switches language. */
function useDocumentLang(): Lang {
  const [lang, setLang] = useState<Lang>('en');
  useEffect(() => {
    const read = () => {
      const attr = document.documentElement.lang;
      if (attr !== 'en' && isLang(attr)) return setLang(attr);
      const pref = readLanguagePreference();
      setLang(pref === 'auto' ? detectLanguage() : pref);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => observer.disconnect();
  }, []);
  return lang;
}

/**
 * A Spotify-style player pinned to the bottom of every page. It shuffles the Pool, plays each
 * Track through the YouTube embed (kept visible as the cover) and highlights the Synced lyric line
 * being sung. Mounted in the root shell so it keeps playing across page changes.
 */
export function MusicPlayer() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || pool.length === 0) return null;
  return <Player />;
}

function Player() {
  const ui = uiStrings[useDocumentLang()].music;
  const [queue] = useState<Track[]>(() => shuffled(pool));
  const [index, setIndex] = useState(0);
  // Every page load starts as the small round button.
  const [view, setView] = useState<View>('hidden');

  const track = queue[index];
  const next = useCallback(() => setIndex(i => (i + 1) % queue.length), [queue.length]);
  const host = useRef<HTMLDivElement>(null);
  const yt = useYouTubePlayer(host, track.videoId, next);
  const duration = yt.duration || track.duration;
  const current = activeLine(track.lines, yt.time);
  const playing = yt.status === 'playing';

  const previous = () => {
    if (yt.time > 3) yt.seek(0);
    else setIndex(i => (i - 1 + queue.length) % queue.length);
  };

  // Keep the sung line centred in the lyrics view.
  const lyricsList = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    if (view !== 'lyrics' || current < 0) return;
    const line = lyricsList.current?.children[current] as HTMLElement | undefined;
    if (!line) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Scroll only the sidebar, never the page behind it.
    const box = line.parentElement!.parentElement!;
    box.scrollTo({ top: line.offsetTop - box.offsetTop - box.clientHeight / 2 + line.offsetHeight / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [current, view, track.id]);

  useEffect(() => {
    if (view !== 'lyrics') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setView('bar'); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const toggle = () => (playing ? yt.pause() : yt.play());
  const sung = current >= 0 ? track.lines[current][1] : '';

  return (
    <aside className="music" data-view={view} data-status={yt.status} aria-label={ui.player}>
      {view === 'hidden' && (
        <button type="button" className="music-fab" onClick={() => setView('bar')} aria-label={ui.open}>
          {playing
            ? <span className="music-eq is-on" aria-hidden="true"><i /><i /><i /></span>
            : <svg className="music-note" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6l10-2v11.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="6.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" /></svg>}
        </button>
      )}

      <div className="music-card">
        <button type="button" className="music-minimize" onClick={() => setView('hidden')} aria-label={ui.minimize} title={ui.minimize}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {/* One iframe for the whole session; CSS resizes it between the bar and the lyrics view. */}
        <div className="music-video" ref={host}>
          {yt.status === 'error' && <p className="music-error">{ui.unavailable}</p>}
        </div>

        <div className="music-meta">
          <button type="button" className="music-title" onClick={() => setView(view === 'lyrics' ? 'bar' : 'lyrics')} aria-expanded={view === 'lyrics'} aria-label={view === 'lyrics' ? ui.collapse : ui.expand}>
            <strong>{track.title}</strong>
            <span>{track.artist}</span>
          </button>
          <p className="music-now" aria-live="off">{sung || '♪'}</p>
        </div>

        <div className="music-progress">
          <span>{formatTime(yt.time)}</span>
          <input
            type="range" min={0} max={Math.max(1, Math.floor(duration))} step={1} value={Math.floor(yt.time)}
            onChange={e => yt.seek(+e.target.value)} aria-label={ui.seek}
            style={{ '--p': `${(yt.time / Math.max(1, duration)) * 100}%` } as React.CSSProperties}
          />
          <span>{formatTime(duration)}</span>
        </div>

        <div className="music-controls">
          <button type="button" onClick={previous} aria-label={ui.previous}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6h2v12H7zM10 12l9-6v12z" /></svg></button>
          <button type="button" className="music-play" onClick={toggle} disabled={yt.status === 'loading'} aria-label={playing ? ui.pause : ui.play}>
            {playing
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>}
          </button>
          <button type="button" onClick={next} aria-label={ui.next}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6h2v12h-2zM14 12L5 6v12z" /></svg></button>
          <button type="button" className="music-lyrics-toggle" onClick={() => setView(view === 'lyrics' ? 'bar' : 'lyrics')} aria-pressed={view === 'lyrics'} aria-label={view === 'lyrics' ? ui.collapse : ui.expand}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h12M4 11h16M4 16h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
          </button>
        </div>
      </div>

      {view === 'lyrics' && (
        <section className="music-lyrics" aria-label={ui.lyrics}>
          <header>
            <span>{ui.lyrics}</span>
            <button type="button" onClick={() => setView('bar')} aria-label={ui.collapse}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
          </header>
          <div className="music-scroll">
          <ol ref={lyricsList}>
            {track.lines.map(([at, words], i) => (
              <li key={`${track.id}-${i}`} className={i === current ? 'is-current' : i < current ? 'is-past' : undefined}>
                <button type="button" onClick={() => { yt.seek(at); if (!playing) yt.play(); }} tabIndex={-1}>{words || '♪'}</button>
              </li>
            ))}
          </ol>
          </div>
          <p className="music-credit">{ui.lyricsFrom}</p>
        </section>
      )}
    </aside>
  );
}
