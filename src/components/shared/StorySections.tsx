import { useEffect } from 'react';
import { localized, type Project } from '../../lib/site';
import { FeatureArt } from '../slides/FeatureArt';
import { FlowPreview } from '../slides/mockups';
import { illustrationFor } from '../slides/illustrations';

/** The project's stories as ordered sections; each section id is the story id, so `#<id>` links land on it. */
export function StorySections({ project }: { project: Project }) {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    // Wait a frame so the zoom arrival has laid the page out before scrolling.
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, []);
  const en = (v: Parameters<typeof localized>[0]) => localized(v, 'en');
  return (
    <>
      {project.stories?.map(story => {
        const Illustration = story.illustration ? illustrationFor(story.illustration) : undefined;
        return (
          <section key={story.id} id={story.id} className="story-section">
            {story.icon && <FeatureArt id={story.icon} />}
            <h2>{en(story.title)}</h2>
            {story.visual && !story.illustration && project.diagram && <div className="story-section-visual" aria-hidden="true" inert><FlowPreview diagram={project.diagram} highlight={story.visual} /></div>}
            {story.long.map(paragraph => <p key={en(paragraph)}>{en(paragraph)}</p>)}
            {Illustration && <Illustration />}
          </section>
        );
      })}
    </>
  );
}
