import { useRef, useState, type MouseEvent } from 'react';
import { localized, type Story } from '../../lib/site';
import { Copy, usePortfolio } from '../shared/PortfolioContext';
import { FeatureArt } from './FeatureArt';
import { StoryDialog } from './StoryDialog';

/**
 * A project's stories in a popup. `list` shows one button per story; `button` shows a single
 * "See the story" button that opens the first story, with previous/next inside the popup.
 */
export function StoryChain({ stories, slug, variant = 'list', className }: { stories: Story[]; slug: string; variant?: 'list' | 'button'; className?: string }) {
  const { lang } = usePortfolio();
  const [selected, setSelected] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const open = (e: MouseEvent<HTMLButtonElement>, i: number) => {
    // Never let a click reach the card link or the deck's zoom handler.
    e.stopPropagation();
    opener.current = e.currentTarget;
    setSelected(i);
  };
  const close = () => {
    setSelected(null);
    opener.current?.focus({ preventScroll: true });
  };
  const step = (d: number) => setSelected(i => (i === null ? i : Math.min(stories.length - 1, Math.max(0, i + d))));
  const dialog = (
    <StoryDialog
      story={selected === null ? null : stories[selected]}
      slug={slug}
      onClose={close}
      position={selected === null ? undefined : { index: selected, total: stories.length }}
      onPrev={variant === 'button' && selected ? () => step(-1) : undefined}
      onNext={variant === 'button' && selected !== null && selected < stories.length - 1 ? () => step(1) : undefined}
    />
  );
  if (variant === 'button') {
    return (
      <>
        <button type="button" className={`story-open${className ? ` ${className}` : ''}`} aria-haspopup="dialog" onClick={e => open(e, 0)}>
          <Copy k="seeStory" as="span" />
        </button>
        {dialog}
      </>
    );
  }
  return (
    <>
      <ol className="story-chain">
        {stories.map((story, i) => (
          <li className="story" key={story.id}>
            <button type="button" className="story-toggle" aria-haspopup="dialog" onClick={e => open(e, i)}>
              {story.icon && <FeatureArt id={story.icon} />}
              <span className="story-title">{localized(story.title, lang)}</span>
            </button>
          </li>
        ))}
      </ol>
      {dialog}
    </>
  );
}
