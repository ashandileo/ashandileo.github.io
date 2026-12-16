import { featuredProjects, site } from '../../lib/site';
import { Masthead } from '../home/Masthead';
import { Copy, usePortfolio } from '../home/PortfolioContext';

export function IntroSlide() {
  const { ui } = usePortfolio();
  return (
    <section className="slide intro-slide" id="intro" data-slide data-card="intro" aria-labelledby="intro-title">
      <Masthead />
      <div className="slide-inner slide-inner--single">
        <div className="slide-text">
        <Copy k="role" as="p" className="slide-kicker" />
        <h1 id="intro-title" className="slide-title">{site.profile.name}</h1>
        <Copy k="introOne" as="p" className="slide-oneliner" />
        <Copy k="introTwo" as="p" className="slide-body" />
        <a className="slide-more" href={`#work-${featuredProjects[0].slug}`}>{ui.seeWork}</a>
        </div>
      </div>
    </section>
  );
}
