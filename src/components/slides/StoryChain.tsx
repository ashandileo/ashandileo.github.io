import { useId, useState, type MouseEvent } from 'react';
import { localized, type Story } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';

/** A chain of small stories; each title toggles its detail. Several can be open at once. */
export function StoryChain({ stories }: { stories: Story[] }) {
  const { lang } = usePortfolio();
  const baseId = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const toggle = (e: MouseEvent<HTMLButtonElement>, i: number) => {
    // Never let a click reach the card link or the deck's zoom handler.
    e.stopPropagation();
    e.preventDefault();
    setOpen(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });
  };
  return (
    <ol className="story-chain">
      {stories.map((story, i) => {
        const detailId = `${baseId}-story-${i}`;
        const isOpen = open.has(i);
        return (
          <li className="story" key={i}>
            <button type="button" className="story-toggle" aria-expanded={isOpen} aria-controls={detailId} onClick={e => toggle(e, i)}>
              {story.icon && <span className="story-icon" aria-hidden="true">{story.icon}</span>}
              <span className="story-title">{localized(story.title, lang)}</span>
            </button>
            <p id={detailId} className="story-detail" hidden={!isOpen}>{localized(story.detail, lang)}</p>
          </li>
        );
      })}
    </ol>
  );
}
