import { useRef } from 'react';
import { usePortfolio } from '../home/PortfolioContext';
import { featuredProjects } from '../../lib/site';
import { Icon } from '../Icon';
import { Masthead } from '../home/Masthead';
import { BookDialog, ShelfProvider } from '../home/Writing';
import { ContactSlide } from './ContactSlide';
import { ExperienceSlide } from './ExperienceSlide';
import { IntroSlide } from './IntroSlide';
import { Opener } from './Opener';
import { ProjectSlide } from './ProjectSlide';
import { SideProjectsSlide } from './SideProjectsSlide';
import { SkillsSlide } from './SkillsSlide';
import { usePagedDeck } from './usePagedDeck';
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
      {/* Shown only in paged mode; usePagedDeck wires the clicks and the disabled state. */}
      <nav className="deck-nav" aria-label={ui.sectionNav}>
        <button type="button" data-deck-prev aria-label={ui.previousSection}><Icon name="chevron-down" size={18} /></button>
        <button type="button" data-deck-next aria-label={ui.nextSection}><Icon name="chevron-down" size={18} /></button>
      </nav>
      <nav className="deck-dots" aria-hidden="true">
        {Array.from({ length: featuredProjects.length + 6 }, (_, i) => <i key={i} />)}
      </nav>
      <p className="visually-hidden" aria-live="polite" data-deck-announce />
      <BookDialog />
    </ShelfProvider>
  );
}
