/** WCAG 2.x relative luminance of a #RRGGBB color. */
const luminance = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

/** WCAG contrast ratio between two #RRGGBB colors (1 to 21). */
export const contrast = (hexA, hexB) => {
  const [x, y] = [luminance(hexA), luminance(hexB)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
