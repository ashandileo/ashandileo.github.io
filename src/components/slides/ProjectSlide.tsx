import type { CSSProperties, MouseEvent } from 'react';
import { localized, site, type Project } from '../../lib/site';
import { Html, usePortfolio } from '../shared/PortfolioContext';
import { useZoomNavigate } from '../../hooks/useZoomNavigate';
import { FlowPreview, mockupFor } from './mockups';
import { FeatureArt } from './FeatureArt';
import { StoryChain } from './StoryChain';
import { StatTile, Tile } from './Tile';

export const paletteStyle = (project: Project) => {
  const p = project.palette;
  return p ? ({ '--accent': p.accent, '--accent-2': p.accent2, '--accent-3': p.accent3 } as CSSProperties) : undefined;
};

/** A project card takes its color from the project accent; text on it is cream. */
const cardStyle = (project: Project) =>
  ({ ...paletteStyle(project), ...(project.palette && { '--card': project.palette.accent }) }) as CSSProperties;

/** Featured project as bento tiles: title, flow preview, two stats, two features, story popup and detail link. */
export function ProjectSlide({ project }: { project: Project }) {
  const { lang, t, ui } = usePortfolio();
  const zoom = useZoomNavigate();
  const titleId = `work-${project.slug}-title`;
  const Mockup = project.diagram ? undefined : mockupFor(project.slug);
  const role = (project.experienceIndex !== undefined ? site.experience[project.experienceIndex]?.role : undefined) ?? project.role;
  const kicker = [role, project.period ?? project.year].join(' · ');
  // Employer logo only; side projects (independent/freelance) have no company mark worth showing.
  const company = project.companyId && !['independent', 'freelance'].includes(project.companyId) ? site.companies[project.companyId] : undefined;
  const stories = project.stories?.length ? project.stories : undefined;
  const link = { href: `/work/${project.slug}/`, 'data-zoom-source': project.slug, onClick: (e: MouseEvent<HTMLAnchorElement>) => zoom(e, project.slug) };
  return (
    <section className="slide project-slide" id={`work-${project.slug}`} data-slide data-card="project" aria-labelledby={titleId} style={cardStyle(project)}>
      {/* A cover link spans the whole card, so clicking anywhere opens the detail page. */}
      <div className="project-card slide-inner slide-inner--bento project-card--cover">
        <div className="bento project-bento">
          <Tile span={2} className="slide-text project-head">
            <p className="slide-kicker">
              {company?.logo && <span className="company-logo" aria-hidden="true"><img src={company.logo} alt="" width={24} height={24} loading="lazy" /></span>}
              {kicker}
            </p>
            <h2 id={titleId} className="slide-title">{project.slideTitle ?? project.title}</h2>
            <p className="slide-oneliner">{localized(project.description, lang)}</p>
            {project.clientRenamed && <Html as="p" className="project-disclosure" html={t('clientRenamed')} />}
            <div className="project-actions">
              {stories && <StoryChain stories={stories} slug={project.slug} variant="button" />}
              <a className="slide-more slide-more--cover" aria-describedby={titleId} {...link}>{ui.viewDetail}</a>
            </div>
          </Tile>
          {(project.diagram || Mockup) && (
            <Tile span={2} rows={3} tone="plain" className="slide-visual project-visual">
              {project.diagram ? <FlowPreview diagram={project.diagram} /> : Mockup && <Mockup />}
            </Tile>
          )}
          {project.stats?.map((stat, i) => <StatTile key={i} stat={stat} />)}
          {project.features?.map((f, i) => (
            <Tile key={i} className="project-feature">
              <FeatureArt id={f.icon} animate />
              <span className="tile-title">{localized(f.label, lang)}</span>
            </Tile>
          ))}
        </div>
      </div>
    </section>
  );
}
