import { Fragment, useLayoutEffect, useRef, type CSSProperties, type ReactElement } from 'react';
import { previewColumns } from '../../../lib/flow';
import { localized, type Diagram, type FlowScreen } from '../../../lib/site';
import { usePortfolioLang } from '../../shared/PortfolioContext';

const bars = (n: number, cls = 'sk') => Array.from({ length: n }, (_, i) => <i key={i} className={cls} />);

/** Skeleton screens: grey blocks only, so nothing of a real client screen shows. */
const screens: Record<FlowScreen, () => ReactElement> = {
  phone: () => <><i className="sk sk-title" /><i className="sk sk-hero" />{bars(3, 'sk sk-row')}<i className="sk sk-cta" /></>,
  browser: () => <><i className="sk-chrome" /><i className="sk sk-side" /><span className="sk-rows">{bars(4, 'sk sk-row')}</span></>,
  map: () => <>{[[22, 30], [58, 58], [78, 22], [36, 72]].map(([x, y], i) => <i key={i} className="sk-pin" style={{ '--x': `${x}%`, '--y': `${y}%` } as CSSProperties} />)}</>,
  pdf: () => <><i className="sk sk-title" />{bars(2, 'sk sk-line')}<i className="sk sk-block" />{bars(2, 'sk sk-line')}</>,
  pos: () => <><i className="sk sk-display" /><span className="sk-keys">{bars(6, 'sk sk-key')}</span></>,
  qr: () => <>{['tl', 'tr', 'bl'].map(c => <i key={c} className={`sk-finder sk-finder-${c}`} />)}{[[55, 55], [80, 55], [55, 80], [80, 80], [45, 15], [15, 45]].map(([x, y], i) => <i key={i} className="sk-dot" style={{ '--x': `${x}%`, '--y': `${y}%` } as CSSProperties} />)}</>,
  icon: () => <>{bars(3, 'sk sk-rack')}</>,
};

/**
 * A project's system flow as skeleton boxes: what was built, left to right, with a caption and
 * tech chips per box. `highlight` names the node a story is about.
 */
export function FlowPreview({ diagram, highlight }: { diagram: Diagram; highlight?: string }) {
  const lang = usePortfolioLang();
  const columns = previewColumns(diagram);
  const label = `Flow: ${columns.flatMap(c => c.nodes.map(n => n.label)).join(', then ')}`;
  const stage = useRef<HTMLDivElement>(null);
  // The CSS font size guesses the flow's proportions; a tall flow in a wide, short panel (a
  // zoomed-out browser) still overflows, so shrink the type until the boxes fit.
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => {
      el.style.removeProperty('--fit');
      const pad = parseFloat(getComputedStyle(el).paddingTop) * 2;
      // Each column's natural height (its grid rows stretch, so measure the boxes): layout sizes,
      // which the slide's entrance transform doesn't skew.
      const cols = [...el.querySelectorAll<HTMLElement>('.flow-col')];
      const h = Math.max(...cols.map(col => {
        const nodes = [...col.children] as HTMLElement[];
        const tallest = Math.max(...nodes.map(n => n.offsetHeight));
        return tallest * nodes.length + parseFloat(getComputedStyle(col).rowGap) * (nodes.length - 1);
      }));
      const w = ([...el.children] as HTMLElement[]).reduce((sum, k) => sum + k.offsetWidth, 0);
      // The panel, not the stage: the stage grows with an overflowing flow.
      const panel = el.parentElement!;
      const scale = Math.min(1, (panel.clientHeight - pad) / h, (panel.clientWidth - pad) / w);
      if (scale < 1) el.style.setProperty('--fit', String(Math.floor(scale * 100) / 100));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el.parentElement!);
    return () => observer.disconnect();
  }, [diagram, lang]);
  return (
    <div className="mockup flow-preview" role="img" aria-label={label}>
      <div className="flow-stage" ref={stage}>
        {columns.map((column, c) => {
          const nodes = (
            <div className="flow-col">
              {column.nodes.map(node => {
                const Screen = node.screen ? screens[node.screen] : undefined;
                return (
                  <div key={node.id} className="flow-node" data-node={node.id} data-highlight={node.id === highlight ? '' : undefined}>
                    {Screen && <span className="flow-screen" data-screen={node.screen}><Screen /></span>}
                    {node.badge && <span className="flow-badge">{node.badge}</span>}
                    <b className="flow-label">{node.label}</b>
                    {node.caption && <span className="flow-caption">{localized(node.caption, lang)}</span>}
                    {node.stack?.length ? <ul className="flow-stack">{node.stack.map(tool => <li key={tool}>{tool}</li>)}</ul> : null}
                  </div>
                );
              })}
            </div>
          );
          if (c === 0) return <Fragment key={c}>{nodes}</Fragment>;
          // One link per box, on the same grid rows as the boxes, so each line meets its box's middle.
          return (
            <div key={c} className="flow-step">
              <div className="flow-links" style={{ '--n': column.nodes.length } as CSSProperties}>
                {column.nodes.map((node, i) => (
                  <i key={node.id} className="flow-link" data-none={column.links.some(([, b]) => b === node.id) ? undefined : ''} style={{ '--i': c + i } as CSSProperties} />
                ))}
              </div>
              {nodes}
            </div>
          );
        })}
      </div>
    </div>
  );
}
