import type { ReactNode, Ref } from 'react';

type Panel = { caption: string; children: ReactNode };

/** Two wireframe panels, the old way next to the new one. Decorative: the story text already says it. */
export function BeforeAfter({ before, after, figureRef }: { before: Panel; after: Panel; figureRef?: Ref<HTMLElement> }) {
  return (
    <figure ref={figureRef} className="ba" aria-hidden="true">
      <div className="ba-panel ba-before">
        <span className="ba-tag">BEFORE</span>
        <div className="ba-stage">{before.children}</div>
        <p className="ba-caption">{before.caption}</p>
      </div>
      <div className="ba-panel ba-after">
        <span className="ba-tag">AFTER</span>
        <div className="ba-stage">{after.children}</div>
        <p className="ba-caption">{after.caption}</p>
      </div>
    </figure>
  );
}

/** A grey text line; `w` is its width in percent. */
export const Bar = ({ w = 100, accent = false }: { w?: number; accent?: boolean }) => (
  <i className={accent ? 'ba-bar is-accent' : 'ba-bar'} style={{ width: `${w}%` }} />
);

/** A small checkbox, ticked or empty. */
export const Check = ({ on = false }: { on?: boolean }) => <i className={on ? 'ba-check is-on' : 'ba-check'} />;

export const Arrow = () => <span className="ba-arrow">→</span>;

/** Wireframe pointer for animated scenes; hidden until a scene moves it. */
export const Cursor = () => (
  <svg className="ba-cursor" viewBox="0 0 12 16" width="12" height="16"><path d="M1 1v12l3.2-3 2.3 5 2-.9-2.3-5H11z" /></svg>
);

/** Centre of `el` relative to the top-left of `stage`, for placing a cursor on it. */
export function pointAt(el: Element, stage: Element) {
  const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
  return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
}

/** One wireframe panel, for features that had no "before" to compare against. */
export function Scene({ caption, children, figureRef }: Panel & { figureRef?: Ref<HTMLElement> }) {
  return (
    <figure ref={figureRef} className="ba ba-single" aria-hidden="true">
      <div className="ba-panel ba-after">
        <div className="ba-stage">{children}</div>
        <p className="ba-caption">{caption}</p>
      </div>
    </figure>
  );
}
