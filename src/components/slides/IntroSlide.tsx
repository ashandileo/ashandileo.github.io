import { featuredProjects, localized, site } from '../../lib/site';
import { Copy, usePortfolio } from '../shared/PortfolioContext';

export function IntroSlide() {
  const { lang, ui } = usePortfolio();
  const [clients] = site.stats;
  return (
    <section className="slide intro-slide" id="intro" data-slide data-card="intro" aria-labelledby="intro-title">
      <div className="slide-inner">
        <div className="slide-text">
          <Copy k="role" as="p" className="slide-kicker" />
          <h1 id="intro-title" className="slide-title">{site.profile.name}</h1>
          <Copy k="introOne" as="p" className="slide-oneliner" />
          <Copy k="introTwo" as="p" className="slide-body" />
          <div className="intro-ctas">
            <a className="slide-more" href={`#work-${featuredProjects[0].slug}`}>{ui.seeWork}</a>
            <a className="intro-cv" href="/assets/documents/Ashandi_Leonadi_CV_2026.pdf" target="_blank" rel="noopener" type="application/pdf"><Copy k="viewCv" as="span" /></a>
            <a className="intro-open" href="#contact"><Copy k="introOpenTo" as="span" /></a>
          </div>
        </div>
        <div className="slide-visual">
          <figure className="intro-portrait">
            <img src="/assets/images/portrait-cartoon.svg" alt="" width="320" height="400" />
            <span className="intro-clients"><span aria-hidden="true">{clients.value}</span> {localized(clients.label, lang)}</span>
            <Copy k="introNowBadge" as="span" className="intro-badge" />
          </figure>
        </div>
      </div>
    </section>
  );
}
