import { localized, site } from '../../lib/site';
import { Copy, usePortfolio } from '../shared/PortfolioContext';
import { SkillArt } from './SkillArt';
import { Tile } from './Tile';

/** Four business needs, each with a drawing, what was built for it, and the client it was for. */
export function SkillsSlide() {
  const { lang } = usePortfolio();
  return (
    <section className="slide skills-slide" id="skills" data-slide data-card="skills" aria-labelledby="skills-title">
      <div className="slide-inner slide-inner--bento">
        <div className="bento">
          <div className="bento-head"><Copy k="skillsHeading" as="h2" id="skills-title" className="slide-title" /></div>
          {site.skills.map(skill => (
            <Tile key={skill.id} className="skill-tile">
              <SkillArt id={skill.id} />
              <h3 className="tile-title">{localized(skill.title, lang)}</h3>
              <p className="skill-line">{localized(skill.line, lang)}</p>
              <p className="tile-tools">{localized(skill.context, lang)}</p>
            </Tile>
          ))}
        </div>
      </div>
    </section>
  );
}
