import type { CSSProperties } from 'react';
import { localized, site, type Project } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { useZoomNavigate } from './useZoomNavigate';
import { FlowDiagram } from './FlowDiagram';

export const paletteStyle = (project: Project) => {
  const p = project.palette;
  return p ? ({ '--accent': p.accent, '--accent-2': p.accent2, '--accent-3': p.accent3 } as CSSProperties) : undefined;
};

export function ProjectSlide({ project }: { project: Project }) {
  const { lang, ui } = usePortfolio();
  const zoom = useZoomNavigate();
  const titleId = `work-${project.slug}-title`;
  const kicker = [site.companies[project.companyId].name, project.period ?? project.year].join(' · ');
  return (
    <section className="slide project-slide" id={`work-${project.slug}`} data-slide aria-labelledby={titleId} style={paletteStyle(project)}>
      <a className="project-card" href={`/work/${project.slug}/`} data-zoom-source={project.slug} onClick={e => zoom(e, project.slug)}>
        <p className="slide-kicker">{kicker}</p>
        <h2 id={titleId} className="slide-title">{project.title}</h2>
        <p className="slide-oneliner">{localized(project.oneLiner ?? project.description, lang)}</p>
        {project.diagram && project.palette && <FlowDiagram diagram={project.diagram} palette={project.palette} />}
        {project.stack && <ul className="chips" aria-label={ui.stack}>{project.stack.map(t => <li key={t}>{t}</li>)}</ul>}
        <span className="slide-more">{ui.viewDetail}</span>
      </a>
    </section>
  );
}
