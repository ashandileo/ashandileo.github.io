import type { Diagram, Palette } from '../../lib/site';

const W = 140, H = 44, GX = 48, GY = 20, PAD = 12;

/** Inline SVG flow: columns by longest-path depth (left to right), same-depth nodes stacked. */
export function FlowDiagram({ diagram, palette, focusable = false }: { diagram: Diagram; palette: Palette; focusable?: boolean }) {
  const { nodes, edges } = diagram;
  const depth = new Map<string, number>(nodes.map(n => [n.id, 0]));
  for (let pass = 0; pass < nodes.length; pass++)
    for (const [a, b] of edges) depth.set(b, Math.max(depth.get(b)!, depth.get(a)! + 1));
  const rows = new Map<number, number>();
  const pos = new Map<string, { x: number; y: number }>();
  for (const n of nodes) {
    const col = depth.get(n.id)!, row = rows.get(col) ?? 0;
    rows.set(col, row + 1);
    pos.set(n.id, { x: PAD + col * (W + GX), y: PAD + row * (H + GY) });
  }
  const cols = Math.max(...depth.values()) + 1, maxRows = Math.max(...rows.values());
  const width = PAD * 2 + cols * W + (cols - 1) * GX, height = PAD * 2 + maxRows * H + (maxRows - 1) * GY;
  const fill = { accent: palette.accent, accent2: palette.accent2, accent3: palette.accent3, ink: palette.ink ?? '#231F20' };
  const ordered = [...nodes].sort((a, b) => depth.get(a.id)! - depth.get(b.id)!);
  return (
    <div className="flow-scroll" {...(focusable ? { tabIndex: 0 } : {})}>
    <svg className="flow-diagram" role="img" viewBox={`0 0 ${width} ${height}`} width={width} height={height}
      aria-label={`Flow: ${ordered.map(n => n.label).join(', then ')}`}>
      {edges.map(([a, b]) => {
        const p = pos.get(a)!, q = pos.get(b)!;
        return <path key={`${a}-${b}`} d={`M${p.x + W} ${p.y + H / 2} C${p.x + W + GX / 2} ${p.y + H / 2} ${q.x - GX / 2} ${q.y + H / 2} ${q.x} ${q.y + H / 2}`} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} />;
      })}
      {nodes.map(n => {
        const p = pos.get(n.id)!;
        return (
          <g key={n.id}>
            <rect x={p.x} y={p.y} width={W} height={H} rx={10} fill={fill[n.tone]} />
            <text x={p.x + W / 2} y={p.y + H / 2} textAnchor="middle" dominantBaseline="central" fill={n.tone === 'accent2' ? '#231F20' : '#fff'} fontSize={13} fontWeight={600}>{n.label}</text>
          </g>
        );
      })}
    </svg>
    </div>
  );
}
