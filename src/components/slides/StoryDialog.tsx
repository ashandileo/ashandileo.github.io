import { useEffect, useRef, type MouseEvent } from 'react';
import { localized, type Story } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { mockupFor } from './mockups';

/** Modal with the fuller story, its mockup, and a link to the matching section on the detail page. */
export function StoryDialog({ story, slug, onClose }: { story: Story | null; slug: string; onClose: () => void }) {
  const { lang, ui } = usePortfolio();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (story && !dialog.open) dialog.showModal();
    if (!story && dialog.open) dialog.close();
  }, [story]);
  const Visual = story?.visual ? mockupFor(story.visual) : undefined;
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    // Never let a click reach the card link or the deck's zoom handler.
    e.stopPropagation();
    if (e.target === e.currentTarget) ref.current?.close(); // backdrop
  };
  const titleId = `story-dialog-${slug}-title`;
  return (
    <dialog ref={ref} className="story-dialog" aria-labelledby={titleId} onClose={onClose} onClick={onClick}>
      {story && (
        <div className="story-dialog-inner">
          <button type="button" className="story-dialog-close" aria-label={ui.close} onClick={() => ref.current?.close()}>✕</button>
          <h3 id={titleId} className="story-dialog-title">
            {story.icon && <span aria-hidden="true">{story.icon} </span>}{localized(story.title, lang)}
          </h3>
          {Visual && <div className="story-dialog-visual" aria-hidden="true" inert><Visual /></div>}
          <p className="story-dialog-body">{localized(story.body, lang)}</p>
          <a className="story-dialog-more" href={`/work/${slug}/#${story.id}`}>{ui.readMore}</a>
        </div>
      )}
    </dialog>
  );
}
