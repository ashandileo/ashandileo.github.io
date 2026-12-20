import { useEffect, useState } from 'react';
import { loadSocial, setLike, type StorySocial } from '../../lib/storySocial';
import { usePortfolio } from '../shared/PortfolioContext';

/**
 * Like button for one story. Hidden until the API answers, so the static build
 * (or a dev server without /api) just shows the story.
 */
export function StoryActions({ storyKey }: { storyKey: string }) {
  const { ui } = usePortfolio();
  const [data, setData] = useState<StorySocial | null>(null);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    setData(null);
    const ctrl = new AbortController();
    loadSocial(storyKey, ctrl.signal).then(setData, () => {});
    return () => ctrl.abort();
  }, [storyKey]);
  if (!data) return null;

  const toggleLike = () => {
    const liked = !data.liked;
    if (liked) setBurst(b => b + 1);
    setData({ liked, likes: data.likes + (liked ? 1 : -1) }); // optimistic
    setLike(storyKey, liked).then(setData, () => setData(d => d && { liked: !liked, likes: d.likes + (liked ? -1 : 1) }));
  };

  return (
    <div className="story-social">
      <button type="button" className={`story-like${data.liked ? ' is-liked' : ''}`} aria-pressed={data.liked} aria-label={data.liked ? ui.unlike : ui.like} onClick={toggleLike}>
        <svg viewBox="0 0 24 24" aria-hidden="true" key={burst}><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.3 4.5 7 4.5c2.1 0 3.7 1.2 5 3 1.3-1.8 2.9-3 5-3 3.7 0 5.9 3.8 4.5 7.2C19.5 16.4 12 21 12 21Z" /></svg>
        {data.likes > 0 && <span className="story-like-count">{data.likes}</span>}
      </button>
    </div>
  );
}
