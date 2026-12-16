import { site } from '../../lib/site';
import { Masthead } from '../home/Masthead';
import { Copy } from '../home/PortfolioContext';

export function IntroSlide() {
  return (
    <section className="slide intro-slide" id="intro" data-slide aria-labelledby="intro-title">
      <Masthead />
      <div className="slide-inner">
        <Copy k="role" as="p" className="slide-kicker" />
        <h1 id="intro-title" className="slide-title">{site.profile.name}</h1>
        <Copy k="introOne" as="p" className="slide-oneliner" />
        <Copy k="introTwo" as="p" className="slide-body" />
        <a className="slide-more" href="#work-teazzi">See selected work →</a>
      </div>
    </section>
  );
}
