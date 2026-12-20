import { useEffect, useRef, useState } from 'react';
import { localized, sideProjects, site } from '../../lib/site';
import { usePortfolio } from '../shared/PortfolioContext';
import { useZoomNavigate } from '../../hooks/useZoomNavigate';
import { paletteStyle } from './ProjectSlide';
import { SlidePages } from './SlidePages';
import { mockupFor } from './mockups';

type Filter = 'all' | 'freelance' | 'independent';
const FILTERS: Filter[] = ['all', 'freelance', 'independent'];

export function SideProjectsSlide() {
  const { lang, ui } = usePortfolio();
  const zoom = useZoomNavigate();
  const ref = useRef<HTMLElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false, scrollable: false });
  const [filter, setFilter] = useState<Filter>('all');
  const shown = filter === 'all' ? sideProjects : sideProjects.filter(p => p.companyId === filter);

  // Desktop: the cards sit in one horizontal row. The deck swallows wheel events, so a
  // sideways swipe or ←/→ arrives as `deckpage` and scrolls the row one card at a time.
  useEffect(() => {
    const section = ref.current;
    const row = () => section?.querySelector<HTMLElement>('.side-grid');
    const sync = () => {
      const r = row();
      if (!r) return;
      const max = r.scrollWidth - r.clientWidth;
      setEdge({ start: r.scrollLeft <= 2, end: r.scrollLeft >= max - 2, scrollable: max > 2 });
      r.classList.toggle('is-end', r.scrollLeft >= max - 2);
    };
    const onPage = (e: Event) => {
      const r = row();
      if (!r || r.scrollWidth <= r.clientWidth || getComputedStyle(r).gridAutoFlow !== 'column') return;
      scrollRow((e as CustomEvent<{ delta: 1 | -1 }>).detail.delta);
    };
    const onScroll = (e: Event) => {
      const r = row();
      if (!r || getComputedStyle(r).gridAutoFlow !== 'column') return;
      const delta = (e as CustomEvent<{ delta: 1 | -1 }>).detail.delta;
      const max = r.scrollWidth - r.clientWidth;
      const canMove = delta > 0 ? r.scrollLeft < max - 2 : r.scrollLeft > 2;
      if (!canMove) return;
      e.preventDefault();
      scrollRow(delta);
    };
    const r = row();
    r?.scrollTo({ left: 0 });
    section?.addEventListener('deckscroll', onScroll);
    r?.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    section?.addEventListener('deckpage', onPage);
    sync();
    return () => {
      r?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      section?.removeEventListener('deckpage', onPage);
      section?.removeEventListener('deckscroll', onScroll);
    };
  }, [filter]);

  const scrollRow = (delta: number) => {
    const r = ref.current?.querySelector<HTMLElement>('.side-grid');
    const card = r?.querySelector('li');
    if (!r || !card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(r).columnGap || '0');
    r.scrollBy({ left: delta * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return (
    <section ref={ref} className="slide side-slide" id="side-projects" data-slide data-card="side" aria-labelledby="side-projects-title">
      <div className="slide-inner slide-inner--single">
        <div className="slide-text">
        <p className="slide-kicker">{ui.moreWork}</p>
        <h2 id="side-projects-title" className="slide-title">{ui.sideProjects}</h2>
        <div className="side-filter" role="group" aria-label={ui.filterProjects}>
          {FILTERS.map(f => (
            <button key={f} type="button" className="side-filter-btn" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {ui.projectFilters[f]}
            </button>
          ))}
        </div>
        <SlidePages
          key={filter}
          items={shown}
          perPage={1}
          label={ui.sideProjects}
          listClassName="side-grid"
          idOf={project => `work-${project.slug}`}
          render={project => {
            const Mockup = mockupFor(project.slug);
            return (
            <li key={project.slug}>
              <a className="side-card" id={`work-${project.slug}`} href={`/work/${project.slug}/`} data-zoom-source={project.slug} onClick={e => zoom(e, project.slug)} style={paletteStyle(project)}>
                {Mockup ? <span className="side-mock"><Mockup /></span>
                  : project.gallery && <span className="side-mock side-mock--shot"><img src={project.gallery[0].src} alt="" loading="lazy" decoding="async" /></span>}
                <span className="slide-kicker">{[site.companies[project.companyId].name, project.year].join(' · ')}</span>
                <span className="side-title">{project.title}</span>
                <span className="side-desc">{localized(project.description, lang)}</span>
                <span className="slide-more">{ui.viewDetail}</span>
              </a>
            </li>
            );
          }}
        />
        {edge.scrollable && (
          <div className="side-nav">
            <button type="button" className="side-nav-btn" aria-label={ui.prevProjects} disabled={edge.start} onClick={() => scrollRow(-1)}>←</button>
            <button type="button" className="side-nav-btn" aria-label={ui.nextProjects} disabled={edge.end} onClick={() => scrollRow(1)}>→</button>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
