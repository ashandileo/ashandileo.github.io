import { useEffect, useRef, useState, type ReactNode } from 'react';

const PHONE = '(max-width: 700px)';
const SHORT = '(max-height: 760px)';

type PageDeltaEvent = CustomEvent<{ delta: 1 | -1 }>;

/**
 * Splits a tall slide's list into horizontal sub-pages on phones, inside the
 * paged deck. Outside paged mode (desktop, no-JS, reduced motion) it renders
 * the same flat list as before — one `listClassName` list of every item.
 */
export function SlidePages<T>({
  items,
  perPage: perPageTall,
  shortPerPage,
  label,
  render,
  listClassName,
  tag = 'ul',
  idOf
}: {
  items: T[];
  perPage: number;
  /** Items per page on short phones (visible height up to 760px, e.g. Safari with toolbars). */
  shortPerPage?: number;
  label: string;
  render: (item: T, index: number) => ReactNode;
  listClassName: string;
  tag?: 'ul' | 'ol';
  /** Maps an item to its DOM id, so a `location.hash` pointing at an item opens its page. */
  idOf?: (item: T) => string | undefined;
}) {
  const anchorRef = useRef<HTMLElement | null>(null);
  const setAnchor = (el: HTMLElement | null) => { anchorRef.current = el; };
  const [active, setActive] = useState(false);
  const [page, setPage] = useState(0);
  const [short, setShort] = useState(false);
  const perPage = short && shortPerPage ? shortPerPage : perPageTall;
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));

  const pageForHash = (): number => {
    if (!idOf || window.location.hash.length < 2) return 0;
    let id = window.location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* keep raw id */ }
    const idx = items.findIndex(item => idOf(item) === id);
    return idx >= 0 ? Math.floor(idx / perPage) : 0;
  };

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const slide = anchor.closest<HTMLElement>('[data-slide]');
    const deck = anchor.closest<HTMLElement>('.deck');
    const mql = window.matchMedia(PHONE);
    const shortMql = window.matchMedia(SHORT);

    const update = () => {
      setActive(mql.matches && deck?.dataset.deck === 'paged');
      setShort(shortMql.matches);
      setPage(pageForHash());
    };
    update();

    mql.addEventListener('change', update);
    shortMql.addEventListener('change', update);
    const observer = deck ? new MutationObserver(update) : undefined;
    if (deck) observer!.observe(deck, { attributes: true, attributeFilter: ['data-deck'] });

    const onEnter = () => setPage(pageForHash());
    const onPage = (e: Event) => {
      const { delta } = (e as PageDeltaEvent).detail;
      setPage(p => Math.min(pageCount - 1, Math.max(0, p + delta)));
    };
    slide?.addEventListener('deckenter', onEnter);
    slide?.addEventListener('deckpage', onPage);

    return () => {
      mql.removeEventListener('change', update);
      shortMql.removeEventListener('change', update);
      observer?.disconnect();
      slide?.removeEventListener('deckenter', onEnter);
      slide?.removeEventListener('deckpage', onPage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageCount, perPage]);

  if (!active) {
    const List = tag;
    return (
      <List ref={setAnchor} className={listClassName}>
        {items.map((item, i) => render(item, i))}
      </List>
    );
  }

  const List = tag;
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += perPage) chunks.push(items.slice(i, i + perPage));

  return (
    <div className="pages" ref={setAnchor}>
      <div className="pages-viewport">
        <div className="pages-track" style={{ transform: `translateX(-${page * 100}%)` }}>
          {chunks.map((chunk, i) => (
            <List key={i} className={`${listClassName} pages-chunk`} inert={i === page ? undefined : true}>
              {chunk.map((item, j) => render(item, i * perPage + j))}
            </List>
          ))}
        </div>
      </div>
      <div className="pages-controls">
        <button
          type="button"
          data-pages-prev
          className="pages-nav"
          aria-label="Previous page"
          disabled={page === 0}
          onClick={() => setPage(p => Math.max(0, p - 1))}
        >
          ‹
        </button>
        <div data-pages-dots role="group" aria-label={label} className="pages-dots">
          {chunks.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-current={i === page ? 'true' : undefined}
              aria-label={`${label} ${i + 1}`}
              onClick={() => setPage(i)}
            />
          ))}
        </div>
        <button
          type="button"
          data-pages-next
          className="pages-nav"
          aria-label="Next page"
          disabled={page === pageCount - 1}
          onClick={() => setPage(p => Math.min(pageCount - 1, p + 1))}
        >
          ›
        </button>
      </div>
    </div>
  );
}
