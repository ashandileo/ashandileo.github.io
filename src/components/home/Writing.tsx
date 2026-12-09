import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { localeTag } from '../../lib/i18n';
import { articleURL, site } from '../../lib/site';
import { ActionContent } from './Action';
import { FallbackImage } from './FallbackImage';
import { Copy, usePortfolio } from './PortfolioContext';

type Book = (typeof site.articles)[number] & { hidden?: boolean; short?: string; publication?: string; coverColor?: string; category?: string[] };
const catalog = site.articles as Book[];
const books = catalog.filter(book => !book.hidden);
const accents = ['#a8b9df', '#e5ed81', '#c1b6d5', '#a1b8e6'];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

type Shelf = {
  selected: number;
  select(index: number, options?: { announce?: boolean; scroll?: boolean }): void;
  /** Index whose cover is turned open, or undefined before any cover has turned. */
  openCover: number | null | undefined;
  turnCover(index: number | null): void;
  pinned: React.MutableRefObject<number | null>;
  buttons: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  stage: React.RefObject<HTMLDivElement | null>;
  announcement: string;
  /** Book shown in the dialog (null until a book has been opened). */
  inspected: number | null;
  /** Increments on every open request, including reopening the same book. */
  openRequest: number;
  inspect(): void;
  dialog: React.RefObject<HTMLDialogElement | null>;
};

const ShelfContext = createContext<Shelf | null>(null);
const useShelf = () => useContext(ShelfContext)!;

/** Shared state for the shelf and the dialog, which live in different parts of the page. */
export function ShelfProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState(0);
  const [openCover, setOpenCover] = useState<number | null | undefined>(undefined);
  const [announcement, setAnnouncement] = useState('');
  const [inspected, setInspected] = useState<number | null>(null);
  const [openRequest, setOpenRequest] = useState(0);
  const pinned = useRef<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const selectedRef = useRef(0);

  const select = useCallback((index: number, { announce = true, scroll = false } = {}) => {
    const next = clamp(index, 0, books.length - 1);
    selectedRef.current = next;
    setSelected(next);
    if (scroll) {
      const container = stage.current, article = buttons.current[next]?.closest('.publication');
      if (container && article && container.scrollWidth > container.clientWidth) {
        const stageRect = container.getBoundingClientRect(), rect = article.getBoundingClientRect();
        container.scrollTo({ left: container.scrollLeft + rect.left - stageRect.left - (container.clientWidth - rect.width) / 2, behavior: reduced() ? 'auto' : 'smooth' });
      }
    }
    if (announce) setAnnouncement(books[next].title);
  }, []);

  const turnCover = useCallback((index: number | null) => {
    setOpenCover(index);
    if (index !== null) select(index, { announce: false });
  }, [select]);

  const inspect = useCallback(() => {
    setInspected(selectedRef.current);
    setOpenRequest(n => n + 1);
  }, []);

  const value = useMemo<Shelf>(() => ({
    selected, select, openCover, turnCover, pinned, buttons, stage, announcement, inspected, openRequest, inspect, dialog,
  }), [selected, select, openCover, turnCover, announcement, inspected, openRequest, inspect]);
  return <ShelfContext.Provider value={value}>{children}</ShelfContext.Provider>;
}

function useArticleText() {
  const { lang, langIndex, ui } = usePortfolio();
  return {
    ui,
    description: (book: Book) => book.description[langIndex] || book.description[0],
    category: (book: Book) => book.category?.[langIndex] || book.category?.[0] || '',
    date: (book: Book) => new Intl.DateTimeFormat(localeTag[lang], { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(book.date + 'T12:00:00Z')),
    lang,
  };
}

function BookObject({ book, index, inspecting = false }: { book: Book; index: number; inspecting?: boolean }) {
  const { description } = useArticleText();
  const number = String(index + 1).padStart(2, '0');
  const year = book.date.slice(0, 4);
  return (
    <div className="book-object book-object--illustrated" style={{ '--book-cover': book.coverColor } as CSSProperties} aria-hidden="true">
      <div className="book-face book-front">
        <div className="cover-content">
          <span className="cover-edition"><span>{book.publication}</span><span>{number}</span></span>
          <FallbackImage
            className="cover-image" src={book.image} srcSet={`${book.image} 720w`}
            sizes={inspecting ? '(max-width: 680px) 180px, 210px' : '(max-width: 680px) 174px, 180px'}
            width={720} height={960} alt="" loading="lazy" decoding="async"
          />
          <span className="cover-title">{book.short}</span>
          <span className="cover-bottom"><span>{site.profile.name.toUpperCase()}</span><span>{year}</span></span>
        </div>
      </div>
      <div className="book-face book-back">
        <span className="back-mark">{site.profile.name}</span>
        <p>{description(book)}</p>
        <small>Published in {book.publication}<br />{year}</small>
      </div>
      <div className="book-face book-spine"><span>{number}</span><b>{book.title}</b><span>{site.profile.initials}</span></div>
      <div className="book-face book-edge" />
      <div className="book-face book-top" />
      <div className="book-face book-bottom" />
    </div>
  );
}

export function WritingSection() {
  const { mounted, ui } = usePortfolio();
  const { date } = useArticleText();
  const shelf = useShelf();
  const { selected, select, openCover, turnCover, pinned, buttons, stage, announcement, inspect, dialog } = shelf;
  const [toolbarHidden, setToolbarHidden] = useState(true);

  useEffect(() => {
    const container = stage.current;
    if (!mounted || !container) return;
    const sync = () => setToolbarHidden(container.scrollWidth <= container.clientWidth + 1);
    const observer = new ResizeObserver(sync);
    observer.observe(container);
    sync();
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const middle = container.getBoundingClientRect().left + container.clientWidth / 2;
        let closest = 0, distance = Infinity;
        buttons.current.forEach((button, i) => {
          if (!button) return;
          const rect = button.getBoundingClientRect();
          const delta = Math.abs(rect.left + rect.width / 2 - middle);
          if (delta < distance) { distance = delta; closest = i; }
        });
        select(closest, { announce: false });
      });
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => { observer.disconnect(); container.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [mounted, stage, buttons, select]);

  const step = (index: number) => {
    select(index, { scroll: true });
    // Focus after the selection renders, matching the keyboard position.
    requestAnimationFrame(() => buttons.current[clamp(index, 0, books.length - 1)]?.focus({ preventScroll: true }));
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const next = ({ ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: books.length - 1 } as Record<string, number>)[event.key];
    if (next !== undefined) { event.preventDefault(); step(next); }
  };

  return (
    <section className="section writing-section annotated" id="writing" aria-labelledby="writing-title">
      <div className="section-heading has-subtitle">
        <div className="section-heading-copy">
          <Copy k="writingHeading" as="h2" id="writing-title" />
          <Copy k="writingIntro" as="p" className="section-intro" />
        </div>
        <CopyAction k="allWriting" className="section-aside" href={site.profile.writingUrl} />
      </div>
      <MarginNote k="noteShelf" side="right" index={3} />
      <div className={`writing-shelf${mounted ? ' shelf-ready' : ''}`} id="writing-shelf" role="region" aria-label={`Published articles by ${site.profile.name}`} onKeyDown={onKeyDown}>
        <div className="book-stage" id="book-stage" ref={stage}>
          <div className="book-lineup" id="book-lineup">
            {mounted && books.map((book, index) => (
              <article className="publication" key={book.slug} onFocus={() => select(index, { announce: false })}>
                <button
                  type="button" className="shelf-book" aria-haspopup="dialog"
                  ref={el => { buttons.current[index] = el; }}
                  aria-label={`${ui.previewArticle}: ${book.title}`}
                  data-open={openCover === undefined ? undefined : String(openCover === index)}
                  onPointerEnter={event => { if (event.pointerType === 'mouse' && finePointer()) turnCover(index); }}
                  onPointerLeave={() => { if (pinned.current !== index) turnCover(pinned.current); }}
                  onFocus={event => { if (event.currentTarget.matches(':focus-visible')) turnCover(index); }}
                  onClick={() => {
                    if (dialog.current?.open || dialog.current?.dataset.opening) return;
                    select(index);
                    pinned.current = index;
                    turnCover(index);
                    inspect();
                  }}
                >
                  <BookObject book={book} index={index} />
                  <span className="preview-tag" aria-hidden="true">{ui.previewTag}</span>
                </button>
                <a className="publication-title" lang="en" href={articleURL(book)} target="_blank" rel="noreferrer">{book.title}</a>
                <span className="publication-meta">{book.publication} · {date(book)}</span>
              </article>
            ))}
          </div>
        </div>
        <div className="shelf-toolbar" id="shelf-toolbar" hidden={toolbarHidden}>
          <Copy k="shelfHint" className="shelf-hint" />
          <div className="shelf-navigation">
            <span className="book-counter" id="book-counter">{String(selected + 1).padStart(2, '0')} / {String(books.length).padStart(2, '0')}</span>
            <button type="button" className="icon-button" id="book-prev" aria-label={ui.previousArticle} disabled={selected === 0} onClick={() => step(selected - 1)}><Icon name="arrow-left" /></button>
            <button type="button" className="icon-button" id="book-next" aria-label={ui.nextArticle} disabled={selected === books.length - 1} onClick={() => step(selected + 1)}><Icon name="arrow-right" /></button>
          </div>
        </div>
        <p id="shelf-announcement" lang="en" className="sr-only" role="status" aria-live="polite">{announcement}</p>
        <div className="shelf-fallback" id="shelf-fallback" hidden={mounted}>
          {books.map(book => (
            <a key={book.slug} href={articleURL(book)} {...(book.url ? { target: '_blank', rel: 'noreferrer' } : {})}>{book.title} <Icon name="arrow-up-right" /></a>
          ))}
        </div>
      </div>
    </section>
  );
}

const rotateIcon = (
  <svg className="hero-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
    <path d="M19 11a7 7 0 1 0-2 6M19 5v6h-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function BookDialog() {
  const { ui, t, portrait } = usePortfolio();
  const { description, category, date, lang } = useArticleText();
  const { inspected, openRequest: openCount, buttons, dialog: dialogRef } = useShelf();
  const [rotation, setRotation] = useState({ x: -4, y: -24 });
  const closeButton = useRef<HTMLButtonElement>(null);
  const anim = useRef<{ coverFlip?: Animation; entrance?: Animation; exit?: Animation; returnCover?: Animation; restoreFocus?: HTMLButtonElement | null }>({});
  const book = inspected === null ? null : books[inspected];

  // Opening: flip the shelf cover away, then grow the card out of its slot.
  const openRequest = useRef(0);
  useEffect(() => {
    if (inspected === null || openCount === 0) return;
    const dialog = dialogRef.current!;
    if (dialog.open || dialog.dataset.opening) return;
    const a = anim.current;
    const request = ++openRequest.current;
    dialog.dataset.opening = 'true';
    a.returnCover?.cancel();
    a.restoreFocus = buttons.current[inspected];
    const source = a.restoreFocus?.querySelector<HTMLElement>('.book-object');
    if (!source) { delete dialog.dataset.opening; return; }
    const origin = source.getBoundingClientRect();
    setRotation({ x: 0, y: -12 });
    (async () => {
      if (!reduced()) {
        a.coverFlip = source.animate([
          { transform: getComputedStyle(source).transform, opacity: 1, filter: 'blur(0px)' },
          { transform: 'translateY(-6px) rotateY(-90deg)', opacity: 0, filter: 'blur(2px)' },
        ], { duration: 220, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'forwards' });
        await a.coverFlip.finished.catch(() => {});
      }
      if (request !== openRequest.current) return;
      dialog.showModal();
      document.documentElement.classList.add('dialog-open');
      const destination = dialog.getBoundingClientRect();
      if (!reduced()) {
        const dx = origin.left + origin.width / 2 - destination.left - destination.width / 2;
        const dy = origin.top + origin.height / 2 - destination.top - destination.height / 2;
        a.entrance = dialog.animate([
          { transform: `perspective(1200px) translate(${dx}px, ${dy}px) rotateY(90deg) scale(.65)`, opacity: 0, filter: 'blur(4px)' },
          { transform: 'perspective(1200px) translate(0,0) rotateY(0deg) scale(1)', opacity: 1, filter: 'blur(0px)' },
        ], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      // Keep the source cover absent until the card returns to its shelf slot.
      source.style.visibility = 'hidden';
      a.coverFlip?.cancel();
      delete dialog.dataset.opening;
      closeButton.current?.focus({ preventScroll: true });
      portrait.current?.reset();
    })();
    // A new open request (another book) restarts from its own cover.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per open request
  }, [openCount]);

  const close = useCallback(() => {
    const dialog = dialogRef.current!;
    if (!dialog.open || dialog.dataset.closing) return;
    const a = anim.current;
    const style = getComputedStyle(dialog);
    const [currentTransform, currentOpacity, currentFilter] = [style.transform, style.opacity, style.filter];
    a.entrance?.cancel();
    if (reduced()) { dialog.close(); return; }
    const source = a.restoreFocus?.querySelector<HTMLElement>('.book-object');
    const target = a.restoreFocus?.getBoundingClientRect();
    // offset geometry stays stable even when the entrance is interrupted.
    const dx = target ? target.left + target.width / 2 - dialog.offsetLeft - dialog.offsetWidth / 2 : 0;
    const dy = target ? target.top + target.height / 2 - dialog.offsetTop - dialog.offsetHeight / 2 : 0;
    if (source) source.style.visibility = 'hidden';
    dialog.dataset.closing = 'true';
    a.exit = dialog.animate([
      { transform: currentTransform, opacity: currentOpacity, filter: currentFilter },
      { transform: `perspective(1200px) translate(${dx}px, ${dy}px) rotateY(90deg) scale(.65)`, opacity: 0, filter: 'blur(4px)' },
    ], { duration: 420, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'forwards' });
    a.exit.finished.then(() => {
      if (!dialog.open) return;
      a.coverFlip?.cancel();
      dialog.close();
      if (source?.isConnected) {
        source.style.visibility = '';
        a.returnCover = source.animate([
          { transform: 'translateY(-6px) rotateY(-90deg)', opacity: 0, filter: 'blur(2px)' },
          { transform: getComputedStyle(source).transform, opacity: 1, filter: 'blur(0px)' },
        ], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    }).catch(() => {});
  }, [dialogRef]);

  const onClose = () => {
    const a = anim.current;
    const dialog = dialogRef.current!;
    const source = a.restoreFocus?.querySelector<HTMLElement>('.book-object');
    if (source) source.style.visibility = '';
    a.exit?.cancel();
    a.coverFlip?.cancel();
    delete dialog.dataset.closing;
    document.documentElement.classList.remove('dialog-open');
    if (a.restoreFocus?.isConnected) a.restoreFocus.focus({ preventScroll: true });
  };

  return (
    <dialog
      className="book-dialog" id="book-dialog" aria-labelledby="dialog-title" ref={dialogRef}
      style={book ? ({ '--card-accent': accents[catalog.indexOf(book)] } as CSSProperties) : undefined}
      onCancel={event => { event.preventDefault(); close(); }}
      onClose={onClose}
      onClick={event => {
        const dialog = event.currentTarget;
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
      }}
    >
      <button type="button" className="dialog-close" id="book-close" aria-label="Close article preview" ref={closeButton} onClick={close}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /></svg>
      </button>
      <div className="book-dialog-inner">
        <div className="book-inspection">
          <div className="inspection-visual">
            <div
              className="inspection-stage" id="inspection-stage" aria-label="Article cover"
              style={book ? ({ '--inspect-x': rotation.x + 'deg', '--inspect-y': rotation.y + 'deg' } as CSSProperties) : undefined}
            >
              <div id="inspection-book">{book && <BookObject book={book} index={inspected!} inspecting />}</div>
            </div>
            <div className="rotate-actions">
              <button type="button" className="icon-button" id="rotate-left" aria-label={ui.rotateLeft} onClick={() => setRotation(r => ({ ...r, y: r.y - 35 }))}>{rotateIcon}</button>
              <Copy k="rotateHint" />
              <button type="button" className="icon-button" id="rotate-right" aria-label={ui.rotateRight} onClick={() => setRotation(r => ({ ...r, y: r.y + 35 }))}>{rotateIcon}</button>
            </div>
          </div>
          <div className="inspection-copy">
            <span className="book-kicker" id="dialog-category">{book && category(book)}</span>
            <h2 id="dialog-title" lang="en">{book?.title}</h2>
            <p id="dialog-description">{book && description(book)}</p>
            <span className="byline" id="dialog-byline">
              {book && `${site.profile.name} · ${date(book)} · ${book.readTime}${lang === 'zh' ? '' : ' '}${ui.minutesRead}`}
            </span>
            <a className="read-article selection-control" id="dialog-read" href={book ? articleURL(book) : site.profile.writingUrl} target="_blank" rel="noreferrer">
              <ActionContent html={t('readArticle')} />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** A link styled as a call to action, labelled with translated copy. */
export function CopyAction({ k, className, href, external = true, ...rest }: { k: string; className: string; href: string; external?: boolean } & Record<string, unknown>) {
  const { t } = usePortfolio();
  return (
    <a className={`${className} selection-control`} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest}>
      <ActionContent html={t(k)} />
    </a>
  );
}

/** Margin annotation shown in creative mode. Its text is replaced only via React. */
export function MarginNote({ k, side, index, html }: { k: string; side: 'left' | 'right'; index: number; html?: string }) {
  const { t, creative } = usePortfolio();
  return (
    <span
      className={`margin-note note-${side}`} id={`creative-note-${index}`} aria-hidden={!creative}
      dangerouslySetInnerHTML={{ __html: html ?? t(k) }}
    />
  );
}
