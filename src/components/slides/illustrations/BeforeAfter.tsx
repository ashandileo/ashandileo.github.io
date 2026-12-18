import type { ReactNode } from 'react';

type Panel = { caption: string; children: ReactNode };

/** Two wireframe panels, the old way next to the new one. Decorative: the story text already says it. */
export function BeforeAfter({ before, after }: { before: Panel; after: Panel }) {
  return (
    <figure className="ba" aria-hidden="true">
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
