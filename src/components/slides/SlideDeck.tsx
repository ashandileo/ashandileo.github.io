import { featuredProjects } from '../../lib/site';
import { BookDialog, ShelfProvider } from '../home/Writing';
import { ContactSlide } from './ContactSlide';
import { ExperienceSlide } from './ExperienceSlide';
import { IntroSlide } from './IntroSlide';
import { ProjectSlide } from './ProjectSlide';
import { SideProjectsSlide } from './SideProjectsSlide';
import { WritingSlide } from './WritingSlide';

export function SlideDeck() {
  return (
    <ShelfProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <main className="deck" id="main">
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
