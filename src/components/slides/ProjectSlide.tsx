import type { CSSProperties, MouseEvent } from 'react';
import { localized, site, type Project } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { useZoomNavigate } from './useZoomNavigate';
import { isInteractiveMockup, mockupFor } from './mockups';
import { StoryChain } from './StoryChain';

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
  const role = (project.experienceIndex !== undefined ? site.experience[project.experienceIndex]?.role : undefined) ?? project.role;
  const kicker = [role, project.period ?? project.year].join(' · ');
  const stories = project.stories?.length ? project.stories : undefined;
  // A card with stories holds buttons, so it cannot itself be a link.
  const interactive = isInteractiveMockup(project.slug) || !!stories;
  // With a non-interactive mockup the cover link spans the whole card, so the mockup still opens the detail page.
  const coverCard = !!stories && !isInteractiveMockup(project.slug);
  const cardClass = `project-card slide-inner${Mockup ? '' : ' slide-inner--single'}${coverCard ? ' project-card--cover' : ''}`;
  const link = { href: `/work/${project.slug}/`, 'data-zoom-source': project.slug, onClick: (e: MouseEvent<HTMLAnchorElement>) => zoom(e, project.slug) };
  const content = (
    <>
      <div className="slide-text">
        <p className="slide-kicker">{kicker}</p>
        <h2 id={titleId} className="slide-title">{project.slideTitle ?? project.title}</h2>
        {stories
          ? <StoryChain stories={stories} slug={project.slug} />
          : <p className="slide-oneliner">{localized(project.oneLiner ?? project.description, lang)}</p>}
        {project.stack && <ul className="chips" aria-label={ui.stack}>{project.stack.map(t => <li key={t}>{t}</li>)}</ul>}
        {interactive
          ? <a className="slide-more slide-more--cover" aria-describedby={titleId} {...link}>{ui.viewDetail}</a>
          : <span className="slide-more">{ui.viewDetail}</span>}
      </div>
      {Mockup && <div className="slide-visual"><Mockup /></div>}
    </>
  );
  return (
    <section className="slide project-slide" id={`work-${project.slug}`} data-slide data-card="project" aria-labelledby={titleId} style={cardStyle(project)}>
      {interactive ? <div className={cardClass}>{content}</div> : <a className={cardClass} {...link}>{content}</a>}
    </section>
  );
}
