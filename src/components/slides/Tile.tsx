import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { localized, type Stat } from '../../lib/site';
import { usePortfolio } from '../home/PortfolioContext';

export type TileTone = 'plain' | 'accent' | 'accent2' | 'dark' | 'glass';
type TileProps = HTMLAttributes<HTMLElement> & { tone?: TileTone; span?: 1 | 2 | 3 | 4; rows?: 1 | 2 | 3; children?: ReactNode };

/** One rounded box of a bento grid. `span`/`rows` set its grid size on wide screens. */
export function Tile({ tone = 'glass', span, rows, className, style, children, ...rest }: TileProps) {
  const vars = { ...(span && { '--span': span }), ...(rows && { '--rows': rows }), ...style } as CSSProperties;
  return <div className={`tile tile--${tone}${className ? ` ${className}` : ''}`} style={vars} {...rest}>{children}</div>;
}

/** A big number with a short label under it. */
export function StatTile({ stat, tone = 'glass' }: { stat: Stat; tone?: TileTone }) {
  const { lang } = usePortfolio();
  return (
    <Tile tone={tone} className="tile-stat">
      <span className="tile-value">{stat.value}</span>
      <span className="tile-label">{localized(stat.label, lang)}</span>
    </Tile>
  );
}
