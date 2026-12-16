import { useRef } from 'react';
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
  useDeckMotion(deck);
  return (
    <ShelfProvider>
      <a className="skip-link" href="#main">Skip to content</a>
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
