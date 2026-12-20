import type { ReactNode } from 'react';

/** Arrow drawn as geometry so it never depends on the font's ↗ glyph. */
export const ActionArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>
);

const SelectionHandles = () => (
  <span className="selection-handles" aria-hidden="true"><i /><i /><i /><i /></span>
);

/**
 * Inner markup shared by every call to action: a label, an optional arrow, and the
 * four corner handles. `html` is authored copy; a trailing ↗ becomes <ActionArrow />.
 */
export function ActionContent({ html, children }: { html?: string; children?: ReactNode }) {
  let label: ReactNode = null;
  if (html !== undefined) {
    const [before, after] = splitArrow(html);
    label = (
      <>
        {before && <span className="action-label" dangerouslySetInnerHTML={{ __html: before }} />}
        {after !== null && <ActionArrow />}
        {after && <span className="action-label" dangerouslySetInnerHTML={{ __html: after }} />}
      </>
    );
  }
  return (
    <>
      <span className="action-content">{label}{children}</span>
      <SelectionHandles />
    </>
  );
}

function splitArrow(html: string): [string, string | null] {
  const index = html.indexOf('↗');
  if (index < 0) return [html.trim(), null];
  return [html.slice(0, index).trimEnd().trim(), html.slice(index + 1).trim()];
}
