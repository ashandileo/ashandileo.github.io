import { useState } from 'react';
import { companyHTML, site } from '../../lib/site';
import { CopyAction } from '../home/Writing';
import { Copy, Html, usePortfolio } from '../home/PortfolioContext';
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
  const [selected, setSelected] = useState(0);
  const chips = (item: Experience) =>
    item.stack && <ul className="chips" aria-label={ui.stack}>{item.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>;
  const current = entries[selected];

  return (
    <section className="slide experience-slide" id="experience" data-slide data-card="experience" aria-labelledby="experience-title">
      <div className="slide-inner slide-inner--single">
        <div className="slide-text">
        <Copy k="experienceHeading" as="h2" id="experience-title" className="slide-title" />

        {/* Desktop, paged deck: a scannable list of roles with one detail panel. */}
        <div className="exp-explorer">
          <ul className="exp-list">
            {entries.map(({ item }, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="exp-role"
                  aria-current={i === selected ? 'true' : undefined}
                  aria-controls="exp-detail"
                  onClick={() => setSelected(i)}
                  onMouseEnter={() => setSelected(i)}
                  onFocus={() => setSelected(i)}
                >
                  <span className="exp-role-title">{item.role}</span>
                  <span className="exp-role-meta">{site.companies[item.companyId].name} · {item.period}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="exp-detail" id="exp-detail" aria-live="polite">
            <span className="timeline-period">{current.item.period}</span>
            <h3 className="timeline-role">{current.item.role}</h3>
            <Html as="p" className="timeline-company" html={companyHTML(current.item.companyId)} />
            <Html as="p" className="timeline-summary" html={t(`experience${current.index}Summary`)} />
            {chips(current.item)}
          </div>
        </div>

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
