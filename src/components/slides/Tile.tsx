import { forwardRef, useEffect, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { localized, type Stat } from '../../lib/site';
import { usePortfolio } from '../shared/PortfolioContext';
import { useInView } from '../../hooks/useInView';

export type TileTone = 'plain' | 'accent' | 'accent2' | 'dark' | 'glass';
type TileProps = HTMLAttributes<HTMLElement> & { tone?: TileTone; span?: 1 | 2 | 3 | 4; rows?: 1 | 2 | 3; children?: ReactNode };

/** One rounded box of a bento grid. `span`/`rows` set its grid size on wide screens. */
export const Tile = forwardRef<HTMLDivElement, TileProps>(function Tile({ tone = 'glass', span, rows, className, style, children, ...rest }, ref) {
  const vars = { ...(span && { '--span': span }), ...(rows && { '--rows': rows }), ...style } as CSSProperties;
  return <div ref={ref} className={`tile tile--${tone}${className ? ` ${className}` : ''}`} style={vars} {...rest}>{children}</div>;
});

/** Counts the number inside `value` (e.g. "500+") up from zero once `run` turns true; prefix and suffix stay put. */
function CountUp({ value, run }: { value: string; run: boolean }) {
  const m = value.match(/^(\D*)(\d+)(.*)$/);
  const target = m ? Number(m[2]) : 0;
  const [n, setN] = useState(target);
  useEffect(() => {
    if (!m || !run || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - start) / 1400, 1);
      setN(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, target]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <>{value}</>;
  return <>{m[1]}<span style={{ fontVariantNumeric: 'tabular-nums' }}>{run ? n : target}</span>{m[3]}</>;
}

/** A big number with a short label under it. */
export function StatTile({ stat, tone = 'glass' }: { stat: Stat; tone?: TileTone }) {
  const { lang } = usePortfolio();
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <Tile ref={ref} tone={tone} className="tile-stat">
      <span className="tile-value" aria-label={stat.value}><CountUp value={stat.value} run={inView} /></span>
      <span className="tile-label">{localized(stat.label, lang)}</span>
    </Tile>
  );
}
