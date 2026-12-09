import { useEffect, useState } from 'react';

/** Live width of the reading column, shown as a creative-mode annotation. */
export function ColumnMeasure() {
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidth(Math.round(entries[0].contentRect.width)));
    observer.observe(document.querySelector('.folio')!);
    return () => observer.disconnect();
  }, []);
  return <div className="column-measure" aria-hidden="true"><span id="column-width">{width} px</span></div>;
}
