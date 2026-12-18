import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { localized, site, type Story } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';
import { FeatureArt } from './FeatureArt';
import { FlowPreview } from './mockups';
import { StoryActions } from './StoryActions';

/** Reading time for one story: about 5 words a second plus a beat, never under 6s. */
const storyDuration = (text: string) => Math.max(6, Math.round(text.split(/\s+/).length / 5) + 2);

/**
 * Instagram-style story viewer: segmented progress bar, auto-advance, tap the left/right side,
 * swipe, arrow keys, hold or hover to pause. Auto-advance is off for reduced motion.
 */
export function StoryDialog({ story, slug, onClose, position, onPrev, onNext }: {
  story: Story | null; slug: string; onClose: () => void;
  position?: { index: number; total: number }; onPrev?: () => void; onNext?: () => void;
}) {
  const { lang, ui } = usePortfolio();
  const ref = useRef<HTMLDialogElement>(null);
  const [paused, setPaused] = useState(false); // user toggle
  const [held, setHeld] = useState(false); // pointer down or hovering
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (story && !dialog.open) { setPaused(false); dialog.showModal(); }
    if (!story && dialog.open) dialog.close();
  }, [story]);
  const stepping = !!position && !!(onPrev || onNext);
  const body = story ? localized(story.body, lang) : '';
  const playing = stepping && !reduced && !paused && !held;

  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    start.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    if (e.pointerType !== 'mouse') setHeld(true);
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    start.current = null;
    if (e.pointerType !== 'mouse') setHeld(false);
    if (!s || !stepping) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { (dx < 0 ? onNext : onPrev)?.(); return; }
    // A short tap (not a hold or text selection) on the outer thirds steps.
    if (Math.hypot(dx, dy) > 8 || Date.now() - s.t > 400 || window.getSelection()?.toString()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (x < 1 / 3) onPrev?.();
    else if (x > 2 / 3) onNext?.();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (!stepping || (e.target as HTMLElement).closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); onNext?.(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); onPrev?.(); }
    else if (e.key === ' ' && !(e.target as HTMLElement).closest('a, button')) { e.preventDefault(); setPaused(p => !p); }
  };
  const project = site.projects.find(p => p.slug === slug);
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    // Never let a click reach the card link or the deck's zoom handler.
    e.stopPropagation();
    if (e.target === e.currentTarget) ref.current?.close(); // backdrop
  };
  const titleId = `story-dialog-${slug}-title`;
  return (
    <dialog ref={ref} className="story-dialog" aria-labelledby={titleId} onClose={onClose} onClick={onClick} onKeyDown={onKeyDown}>
      {story && (
        <div
          className={`story-dialog-inner${stepping ? ' is-stories' : ''}`}
          onPointerDown={onPointerDown} onPointerUp={onPointerUp}
          onPointerCancel={() => { start.current = null; setHeld(false); }}
          onPointerEnter={e => { if (e.pointerType === 'mouse') setHeld(true); }}
          onPointerLeave={e => { if (e.pointerType === 'mouse') setHeld(false); }}
        >
          {stepping && position && (
            <div className="story-progress" role="progressbar" aria-valuemin={1} aria-valuemax={position.total} aria-valuenow={position.index + 1} aria-valuetext={`${position.index + 1} / ${position.total}`}>
              {Array.from({ length: position.total }, (_, i) => (
                <span key={i} className={`story-seg${i < position.index ? ' is-done' : ''}`}>
                  {i === position.index && (
                    <span
                      key={story.id}
                      className={`story-seg-fill${reduced ? ' is-static' : ''}`}
                      style={{ '--story-dur': `${storyDuration(body)}s`, animationPlayState: playing ? 'running' : 'paused' } as CSSProperties}
                      onAnimationEnd={() => onNext?.()}
                    />
                  )}
                </span>
              ))}
            </div>
          )}
          <div className="story-dialog-bar">
            <div className="story-dialog-author">
              <img src={site.profile.portrait} alt="" width={32} height={32} />
              <span><strong>{site.profile.name}</strong> {project && <span>{project.title} · {project.year}</span>}</span>
            </div>
            {stepping && !reduced && (
              <button type="button" className="story-dialog-pause" aria-label={paused ? ui.playStory : ui.pauseStory} aria-pressed={paused} onClick={() => setPaused(p => !p)}>
                {paused ? '▶' : '❚❚'}
              </button>
            )}
            <button type="button" className="story-dialog-close" aria-label={ui.close} onClick={() => ref.current?.close()}>✕</button>
          </div>
          <div className="story-dialog-content" key={story.id}>
            {story.icon && <FeatureArt id={story.icon} />}
            <h3 id={titleId} className="story-dialog-title">{localized(story.title, lang)}</h3>
            {story.visual && project?.diagram && <div className="story-dialog-visual" aria-hidden="true" inert><FlowPreview diagram={project.diagram} highlight={story.visual} /></div>}
            <p className="story-dialog-body">{body}</p>
            <div className="story-dialog-footer">
              <a className="story-dialog-more" href={`/work/${slug}/#${story.id}`}>{ui.readMore}</a>
              <StoryActions storyKey={`${slug}:${story.id}`} />
            </div>
          </div>
          {stepping && (
            <div className="story-dialog-steps">
              <button type="button" className="story-dialog-prev" aria-label={ui.previousStory} aria-disabled={!onPrev} onClick={() => onPrev?.()}>←</button>
              <button type="button" className="story-dialog-next" aria-label={ui.nextStory} aria-disabled={!onNext} onClick={() => onNext?.()}>→</button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
