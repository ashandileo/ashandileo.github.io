import { localized, sideProjects, site } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { useZoomNavigate } from './useZoomNavigate';
import { paletteStyle } from './ProjectSlide';
import { SlidePages } from './SlidePages';
import { mockupFor } from './mockups';

export function SideProjectsSlide() {
  const { lang, ui } = usePortfolio();
  const zoom = useZoomNavigate();
  return (
    <section className="slide side-slide" id="side-projects" data-slide data-card="side" aria-labelledby="side-projects-title">
      <div className="slide-inner slide-inner--single">
        <div className="slide-text">
        <p className="slide-kicker">{ui.moreWork}</p>
        <h2 id="side-projects-title" className="slide-title">{ui.sideProjects}</h2>
        <SlidePages
          items={sideProjects}
          perPage={1}
          label={ui.sideProjects}
          listClassName="side-grid"
          idOf={project => `work-${project.slug}`}
          render={project => {
            const Mockup = mockupFor(project.slug);
            return (
            <li key={project.slug}>
              <a className="side-card" id={`work-${project.slug}`} href={`/work/${project.slug}/`} data-zoom-source={project.slug} onClick={e => zoom(e, project.slug)} style={paletteStyle(project)}>
                {Mockup && <span className="side-mock"><Mockup /></span>}
                <span className="slide-kicker">{[site.companies[project.companyId].name, project.year].join(' · ')}</span>
                <span className="side-title">{project.title}</span>
                <span className="side-desc">{localized(project.description, lang)}</span>
                <span className="slide-more">{ui.viewDetail}</span>
              </a>
            </li>
            );
          }}
        />
        </div>
      </div>
    </section>
  );
}
