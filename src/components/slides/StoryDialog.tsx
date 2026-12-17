import { useEffect, useRef, type MouseEvent } from 'react';
import { localized, type Story } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { FeatureArt } from './FeatureArt';
import { mockupFor } from './mockups';

/** Modal with the fuller story, its mockup, and a link to the matching section on the detail page. */
export function StoryDialog({ story, slug, onClose, position, onPrev, onNext }: {
  story: Story | null; slug: string; onClose: () => void;
  position?: { index: number; total: number }; onPrev?: () => void; onNext?: () => void;
}) {
  const { lang, ui } = usePortfolio();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (story && !dialog.open) dialog.showModal();
    if (!story && dialog.open) dialog.close();
  }, [story]);
  // When the step button just used disables itself (first/last story), focus moves to the other one,
  // so a keyboard user never drops out of the dialog.
  const lastStep = useRef<'prev' | 'next' | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    const used = lastStep.current;
    lastStep.current = null;
    if (!dialog || !used) return;
    const same = dialog.querySelector<HTMLButtonElement>(`.story-dialog-${used}`);
    const other = dialog.querySelector<HTMLButtonElement>(`.story-dialog-${used === 'next' ? 'prev' : 'next'}`);
    (same && !same.disabled ? same : other)?.focus();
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
          {story.icon && <FeatureArt id={story.icon} />}
          <h3 id={titleId} className="story-dialog-title">{localized(story.title, lang)}</h3>
          {Visual && <div className="story-dialog-visual" aria-hidden="true" inert><Visual /></div>}
          <p className="story-dialog-body">{localized(story.body, lang)}</p>
          <a className="story-dialog-more" href={`/work/${slug}/#${story.id}`}>{ui.readMore}</a>
          {position && (onPrev || onNext) && (
            <div className="story-dialog-steps">
              <button type="button" className="story-dialog-prev" aria-label={ui.previousStory} disabled={!onPrev} onClick={() => { lastStep.current = 'prev'; onPrev?.(); }}>←</button>
              <span className="story-dialog-count">{position.index + 1} / {position.total}</span>
              <button type="button" className="story-dialog-next" aria-label={ui.nextStory} disabled={!onNext} onClick={() => { lastStep.current = 'next'; onNext?.(); }}>→</button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
