import { localized, sideProjects, site } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { paletteStyle } from './ProjectSlide';

export function SideProjectsSlide() {
  const { lang } = usePortfolio();
  return (
    <section className="slide side-slide" id="side-projects" data-slide aria-labelledby="side-projects-title">
      <div className="slide-inner">
        <p className="slide-kicker">More work</p>
        <h2 id="side-projects-title" className="slide-title">Side projects</h2>
        <ul className="side-grid">
          {sideProjects.map(project => (
            <li key={project.slug}>
              <a className="side-card" id={`work-${project.slug}`} href={`/work/${project.slug}/`} data-zoom-source={project.slug} style={paletteStyle(project)}>
                <span className="slide-kicker">{[site.companies[project.companyId].name, project.year].join(' · ')}</span>
                <span className="side-title">{project.title}</span>
                <span className="side-desc">{localized(project.description, lang)}</span>
                <span className="slide-more">View detail →</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
