/** A small decorative QR code: three finder squares plus a fixed module pattern. */
const MODULES = [
  '00000000100000000', '00000000010000000', '00000000101000000', '00000000010000000',
  '00000000110000000', '00000000001000000', '00000000101000000', '00000000000000000',
  '10110101101101011', '01001010010110100', '11010110101001101', '00101001011010010',
  '00000000110101101', '00000000010010110', '00000000101101001', '00000000011010110', '00000000100101011',
];
const Finder = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="7" height="7" rx="1" /><rect x="1" y="1" width="5" height="5" rx=".6" fill="#fff" /><rect x="2" y="2" width="3" height="3" rx=".4" />
  </g>
);

export function QrCode() {
  return (
    <svg className="ba-qr" viewBox="0 0 17 17" shapeRendering="crispEdges">
      {MODULES.flatMap((row, y) => [...row].map((c, x) => (c === '1' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)))}
      <Finder x={0} y={0} /><Finder x={10} y={0} /><Finder x={0} y={10} />
    </svg>
  );
}
