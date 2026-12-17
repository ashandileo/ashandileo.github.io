import { useState } from 'react';
import { companyHTML, site } from '../../lib/site';
import { CopyAction } from '../home/Writing';
import { Copy, Html, usePortfolio } from '../home/PortfolioContext';
import { Modal } from './Modal';
import { SlidePages } from './SlidePages';

type Experience = (typeof site.experience)[number];
type Entry = { item: Experience; index: number };

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Start of a period like "Mar 2021 — Dec 2025" or "2021 — 2024", as a sortable number. */
function startOf(period: string): number {
  const [, month, year] = period.match(/^\s*(?:([A-Za-z]{3})\w*\s+)?(\d{4})/) ?? [];
  if (!year) return 0;
  const m = month ? MONTHS.indexOf(month.toLowerCase()) : 0;
  return Number(year) * 12 + Math.max(0, m);
}

/** Newest first, by start date. Keeps each entry's original index for its translated summary key. */
const entries: Entry[] = site.experience
  .map((item, index) => ({ item, index }))
  .sort((a, b) => startOf(b.item.period) - startOf(a.item.period));

export function ExperienceSlide() {
  const { t, ui } = usePortfolio();
  const [selected, setSelected] = useState<number | null>(null);
  const chips = (item: Experience) =>
    item.stack && <ul className="chips" aria-label={ui.stack}>{item.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>;
  const current = entries[selected ?? 0];
  const close = () => {
    const i = selected;
    setSelected(null);
    if (i !== null) document.getElementById(`exp-tile-${i}`)?.focus({ preventScroll: true });
  };

  return (
    <section className="slide experience-slide" id="experience" data-slide data-card="experience" aria-labelledby="experience-title">
      <div className="slide-inner slide-inner--single">
        <div className="slide-text">
        <Copy k="experienceHeading" as="h2" id="experience-title" className="slide-title" />

        {/* Desktop, paged deck: one tile per role, newest first; a tile opens its story in a popup. */}
        <div className="exp-explorer bento exp-bento">
          {entries.map(({ item }, i) => (
            <button
              key={i}
              id={`exp-tile-${i}`}
              type="button"
              className={`tile tile--${i === 0 ? 'plain' : 'glass'} exp-tile`}
              aria-haspopup="dialog"
              onClick={e => { e.stopPropagation(); setSelected(i); }}
            >
              <span className="tile-meta">{item.period}</span>
              <span className="tile-title">{site.companies[item.companyId].name}</span>
              <span className="exp-tile-role">{item.role}</span>
            </button>
          ))}
        </div>
        <Modal open={selected !== null} titleId="exp-dialog-title" onClose={close} className="exp-dialog">
          <span className="timeline-period">{current.item.period}</span>
          <h3 id="exp-dialog-title" className="story-dialog-title">{current.item.role}</h3>
          <Html as="p" className="timeline-company" html={companyHTML(current.item.companyId)} />
          <Html as="p" className="story-dialog-body" html={t(`experience${current.index}Summary`)} />
          {chips(current.item)}
        </Modal>

        {/* Phone (horizontal pages), no-JS and reduced motion: the full timeline. */}
        <SlidePages
          items={entries}
          perPage={2}
          shortPerPage={1}
          label={t('experienceHeading')}
          tag="ol"
          listClassName="timeline"
          render={({ item, index }, i) => (
            <li key={i} className="timeline-item">
              <span className="timeline-period">{item.period}</span>
              <h3 className="timeline-role">{item.role}</h3>
              <Html as="p" className="timeline-company" html={companyHTML(item.companyId)} />
              <Html as="p" className="timeline-summary" html={t(`experience${index}Summary`)} />
              {chips(item)}
            </li>
          )}
        />
        <div className="slide-links">
          <CopyAction k="linkedinHistory" className="text-link" href={site.profile.experienceUrl} />
          <CopyAction k="viewCv" className="text-link" href="/assets/documents/Ashandi_Leonadi_CV_2026.pdf" external={false} target="_blank" rel="noopener" type="application/pdf" />
        </div>
        </div>
      </div>
    </section>
  );
}
