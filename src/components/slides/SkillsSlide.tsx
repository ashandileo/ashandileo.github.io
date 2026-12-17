import { localized, site } from '../../lib/site';
import { Copy, usePortfolio } from '../home/PortfolioContext';
import { Tile } from './Tile';

/** "What I do": four skill tiles, each one line and a few tools. */
export function SkillsSlide() {
  const { lang } = usePortfolio();
  return (
    <section className="slide skills-slide" id="skills" data-slide data-card="skills" aria-labelledby="skills-title">
      <div className="slide-inner slide-inner--bento">
        <div className="bento">
          <div className="bento-head"><Copy k="skillsHeading" as="h2" id="skills-title" className="slide-title" /></div>
          {site.skills.map(skill => (
            <Tile key={skill.id} rows={2} className="skill-tile">
              <span className="tile-icon" aria-hidden="true">{skill.icon}</span>
              <h3 className="tile-title">{localized(skill.title, lang)}</h3>
              <p className="skill-line">{localized(skill.line, lang)}</p>
              <p className="tile-tools">{skill.tools.join(' · ')}</p>
            </Tile>
          ))}
        </div>
      </div>
    </section>
  );
}
