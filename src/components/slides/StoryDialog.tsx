import { localized, site, type Story } from '../../lib/site';
import { usePortfolio } from '../shared/PortfolioContext';
import { FeatureArt } from './FeatureArt';
import { FlowPreview } from './mockups';
import { StoryActions } from './StoryActions';
import { StoryViewer, storyDuration } from './StoryViewer';

/** A project story in the Instagram-style viewer. */
export function StoryDialog({ story, slug, onClose, position, onPrev, onNext }: {
  story: Story | null; slug: string; onClose: () => void;
  position?: { index: number; total: number }; onPrev?: () => void; onNext?: () => void;
}) {
  const { lang, ui } = usePortfolio();
  const body = story ? localized(story.body, lang) : '';
  const project = site.projects.find(p => p.slug === slug);
  const titleId = `story-dialog-${slug}-title`;
  return (
    <StoryViewer
      storyId={story?.id ?? null} titleId={titleId} duration={storyDuration(body)}
      subtitle={project && `${project.title} · ${project.year}`}
      position={position} onClose={onClose} onPrev={onPrev} onNext={onNext}
    >
      {story && (
        <>
          {story.icon && <FeatureArt id={story.icon} />}
          <h3 id={titleId} className="story-dialog-title">{localized(story.title, lang)}</h3>
          {story.visual && project?.diagram && <div className="story-dialog-visual" aria-hidden="true" inert><FlowPreview diagram={project.diagram} highlight={story.visual} /></div>}
          <p className="story-dialog-body">{body}</p>
          <div className="story-dialog-footer">
            <a className="story-dialog-more" href={`/work/${slug}/#${story.id}`}>{ui.readMore}</a>
            <StoryActions storyKey={`${slug}:${story.id}`} />
          </div>
        </>
      )}
    </StoryViewer>
  );
}
