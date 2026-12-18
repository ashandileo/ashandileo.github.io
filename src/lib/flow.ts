import type { Diagram, FlowNode } from './site';

/** Each node's column: the length of the longest path that reaches it. */
export function flowDepths(diagram: Diagram): Map<string, number> {
  const depth = new Map<string, number>(diagram.nodes.map(n => [n.id, 0]));
  for (let pass = 0; pass < diagram.nodes.length; pass++)
    for (const [a, b] of diagram.edges) depth.set(b, Math.max(depth.get(b)!, depth.get(a)! + 1));
  return depth;
}

/** One column of a flow preview, with the edges that enter it from the column before. */
export type FlowColumn = { nodes: FlowNode[]; links: [string, string][] };

/** The flow preview's columns, left to right, without the nodes marked `preview: false`. */
export function previewColumns(diagram: Diagram): FlowColumn[] {
  const nodes = diagram.nodes.filter(n => n.preview !== false);
  const shown = new Set(nodes.map(n => n.id));
  const edges = diagram.edges.filter(([a, b]) => shown.has(a) && shown.has(b));
  const depth = flowDepths({ nodes, edges });
  const columns: FlowColumn[] = [];
  for (const node of nodes) (columns[depth.get(node.id)!] ??= { nodes: [], links: [] }).nodes.push(node);
  for (const edge of edges) {
    const [a, b] = edge;
    if (depth.get(b) === depth.get(a)! + 1) columns[depth.get(b)!].links.push(edge);
  }
  return columns;
}
