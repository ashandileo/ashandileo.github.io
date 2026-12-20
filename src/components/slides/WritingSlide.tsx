import { site } from '../../lib/site';
import { CopyAction, WritingShelf } from '../shared/Writing';
import { Copy } from '../shared/PortfolioContext';

export function WritingSlide() {
  return (
    <section className="slide writing-slide" id="writing" data-slide data-card="writing" aria-labelledby="writing-title">
      <div className="slide-inner">
        <div className="slide-text">
          <Copy k="writingHeading" as="h2" id="writing-title" className="slide-title" />
          <Copy k="writingIntro" as="p" className="slide-oneliner" />
          <div className="slide-links">
            <CopyAction k="allWriting" className="pill-link" href={site.profile.writingUrl} />
          </div>
        </div>
        <div className="slide-visual writing-visual">
          <WritingShelf heading={false} />
        </div>
      </div>
    </section>
  );
}
