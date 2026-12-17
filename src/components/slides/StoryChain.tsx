import { useRef, useState, type MouseEvent } from 'react';
import { localized, type Story } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { StoryDialog } from './StoryDialog';

/** A chain of one-line stories; each opens its fuller story in a popup. */
export function StoryChain({ stories, slug }: { stories: Story[]; slug: string }) {
  const { lang } = usePortfolio();
  const [selected, setSelected] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const open = (e: MouseEvent<HTMLButtonElement>, i: number) => {
    // Never let a click reach the card link or the deck's zoom handler.
    e.stopPropagation();
    setSelected(i);
  };
  const close = () => {
    const opener = selected === null ? null : buttons.current[selected];
    setSelected(null);
    opener?.focus({ preventScroll: true });
  };
  return (
    <>
      <ol className="story-chain">
        {stories.map((story, i) => (
          <li className="story" key={story.id}>
            <button type="button" className="story-toggle" aria-haspopup="dialog" ref={el => { buttons.current[i] = el; }} onClick={e => open(e, i)}>
              {story.icon && <span className="story-icon" aria-hidden="true">{story.icon}</span>}
              <span className="story-title">{localized(story.title, lang)}</span>
            </button>
          </li>
        ))}
      </ol>
      <StoryDialog story={selected === null ? null : stories[selected]} slug={slug} onClose={close} />
    </>
  );
}
