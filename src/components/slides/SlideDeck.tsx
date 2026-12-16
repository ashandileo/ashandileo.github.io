import { useRef } from 'react';
import { usePortfolio } from '../home/PortfolioContext';
import { featuredProjects } from '../../lib/site';
import { BookDialog, ShelfProvider } from '../home/Writing';
import { ContactSlide } from './ContactSlide';
import { ExperienceSlide } from './ExperienceSlide';
import { IntroSlide } from './IntroSlide';
import { ProjectSlide } from './ProjectSlide';
import { SideProjectsSlide } from './SideProjectsSlide';
import { useDeckMotion } from './useDeckMotion';
import { WritingSlide } from './WritingSlide';

export function SlideDeck() {
  const deck = useRef<HTMLElement>(null);
  const { ui } = usePortfolio();
  useDeckMotion(deck);
  return (
    <ShelfProvider>
      <a className="skip-link" href="#main">{ui.skipToContent}</a>
      <main className="deck" ref={deck} id="main">
        <IntroSlide />
        {featuredProjects.map(project => <ProjectSlide key={project.slug} project={project} />)}
        <ExperienceSlide />
        <SideProjectsSlide />
        <WritingSlide />
        <ContactSlide />
      </main>
      <BookDialog />
    </ShelfProvider>
  );
}
