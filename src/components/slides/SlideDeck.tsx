import { useRef } from 'react';
import { usePortfolio } from '../shared/PortfolioContext';
import { featuredProjects } from '../../lib/site';
import { Icon } from '../shared/Icon';
import { Masthead } from '../shared/Masthead';
import { BookDialog, ShelfProvider } from '../shared/Writing';
import { DeckIndex } from './DeckIndex';
import { ContactSlide } from './ContactSlide';
import { ExperienceSlide } from './ExperienceSlide';
import { IntroSlide } from './IntroSlide';
import { Opener, OpenerFaces } from './Opener';
import { ProjectSlide } from './ProjectSlide';
import { SideProjectsSlide } from './SideProjectsSlide';
import { SkillsSlide } from './SkillsSlide';
import { usePagedDeck } from '../../hooks/usePagedDeck';
import { WritingSlide } from './WritingSlide';

export function SlideDeck() {
  const deck = useRef<HTMLElement>(null);
  const { ui } = usePortfolio();
  usePagedDeck(deck);
  return (
    <ShelfProvider>
      <Opener />
      <a className="skip-link" href="#main">{ui.skipToContent}</a>
      <header className="deck-masthead"><Masthead /></header>
      <main className="deck" ref={deck} id="main">
        <IntroSlide />
        <SkillsSlide />
        {featuredProjects.map(project => <ProjectSlide key={project.slug} project={project} />)}
        <ExperienceSlide />
        <SideProjectsSlide />
        <WritingSlide />
        <ContactSlide />
      </main>
      <OpenerFaces />
      {/* Shown only in paged mode; usePagedDeck wires the clicks and the disabled state. */}
      <nav className="deck-nav" aria-label={ui.sectionNav}>
        <button type="button" data-deck-prev aria-label={ui.previousSection}><Icon name="chevron-down" size={18} /></button>
        <button type="button" data-deck-next aria-label={ui.nextSection}><Icon name="chevron-down" size={18} /></button>
      </nav>
      <DeckIndex count={featuredProjects.length + 6} />
      <p className="visually-hidden" aria-live="polite" data-deck-announce />
      <BookDialog />
    </ShelfProvider>
  );
}
