import { useState } from 'react';
import { featuredProjects, site } from '../../lib/site';
import { Copy, usePortfolio } from '../home/PortfolioContext';
import { Modal } from './Modal';
import { StatTile, Tile } from './Tile';

export function IntroSlide() {
  const { ui } = usePortfolio();
  const [about, setAbout] = useState(false);
  const open = (e: React.MouseEvent) => { e.preventDefault(); setAbout(true); };
  const close = () => { setAbout(false); document.getElementById('about-open')?.focus({ preventScroll: true }); };
  return (
    <section className="slide intro-slide" id="intro" data-slide data-card="intro" aria-labelledby="intro-title">
      <div className="slide-inner slide-inner--bento">
        <div className="bento intro-bento">
          <Tile tone="plain" span={2} rows={2} className="intro-name">
            <Copy k="role" as="p" className="slide-kicker" />
            <h1 id="intro-title" className="slide-title">{site.profile.name}</h1>
            <Copy k="introPitch" as="p" className="slide-oneliner" />
            <a id="about-open" className="intro-about" href="#about-text" aria-haspopup="dialog" onClick={open}><Copy k="aboutMe" as="span" /> →</a>
            {/* Without JS the dialog never opens, so the longer intro shows here instead. */}
            <noscript><div id="about-text"><Copy k="introOne" as="p" /><Copy k="introTwo" as="p" /><Copy k="introThree" as="p" /></div></noscript>
          </Tile>
          <Tile tone="plain" rows={2} className="intro-photo">
            <img src="/assets/images/portrait.webp" alt="" width="320" height="400" />
            <Copy k="introNowBadge" as="span" className="intro-badge" />
          </Tile>
          {site.stats.map((stat, i) => <StatTile key={i} stat={stat} tone={i === 0 ? 'accent' : i === 1 ? 'accent2' : 'plain'} />)}
          <Tile tone="dark" span={3} className="intro-bar">
            <a className="intro-open" href="#contact"><Copy k="introOpenTo" as="span" /></a>
            <a className="slide-more" href={`#work-${featuredProjects[0].slug}`}>{ui.seeWork}</a>
          </Tile>
        </div>
      </div>
      <Modal open={about} titleId="about-title" onClose={close} className="about-dialog">
        <h3 id="about-title" className="story-dialog-title"><Copy k="aboutMe" as="span" /></h3>
        <div>
          <Copy k="introOne" as="p" className="story-dialog-body" />
          <Copy k="introTwo" as="p" className="story-dialog-body" />
          <Copy k="introThree" as="p" className="story-dialog-body" />
        </div>
      </Modal>
    </section>
  );
}
