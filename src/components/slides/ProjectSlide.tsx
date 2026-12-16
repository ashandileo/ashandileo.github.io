import type { CSSProperties } from 'react';
import { localized, site, type Project } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { useZoomNavigate } from './useZoomNavigate';
import { mockupFor } from './mockups';

export const paletteStyle = (project: Project) => {
  const p = project.palette;
  return p ? ({ '--accent': p.accent, '--accent-2': p.accent2, '--accent-3': p.accent3 } as CSSProperties) : undefined;
};

/** A project card takes its color from the project accent; text on it is cream. */
const cardStyle = (project: Project) =>
  ({ ...paletteStyle(project), ...(project.palette && { '--card': project.palette.accent }) }) as CSSProperties;

export function ProjectSlide({ project }: { project: Project }) {
  const { lang, ui } = usePortfolio();
  const zoom = useZoomNavigate();
  const titleId = `work-${project.slug}-title`;
  const Mockup = mockupFor(project.slug);
  const kicker = [site.companies[project.companyId].name, project.period ?? project.year].join(' · ');
  return (
    <section className="slide project-slide" id={`work-${project.slug}`} data-slide data-card="project" aria-labelledby={titleId} style={cardStyle(project)}>
      <a className={`project-card slide-inner${Mockup ? '' : ' slide-inner--single'}`} href={`/work/${project.slug}/`} data-zoom-source={project.slug} onClick={e => zoom(e, project.slug)}>
        <div className="slide-text">
        <p className="slide-kicker">{kicker}</p>
        <h2 id={titleId} className="slide-title">{project.title}</h2>
        <p className="slide-oneliner">{localized(project.oneLiner ?? project.description, lang)}</p>
        {project.stack && <ul className="chips" aria-label={ui.stack}>{project.stack.map(t => <li key={t}>{t}</li>)}</ul>}
        <span className="slide-more">{ui.viewDetail}</span>
        </div>
        {Mockup && <div className="slide-visual"><Mockup /></div>}
      </a>
    </section>
  );
}
