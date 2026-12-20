import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { localized, type Photo } from '../../lib/site';

/** Photo grid; a photo opens in a dialog with a larger view, its caption and prev/next (buttons or arrow keys). */
export function Gallery({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const en = (v: Photo['alt']) => localized(v, 'en');

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  const step = (d: number) => setIndex(i => (i === null ? i : (i + d + photos.length) % photos.length));
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) ref.current?.close();
  };
  const photo = index === null ? null : photos[index];

  return (
    <>
      <div className="work-gallery">
        {photos.map((p, i) => (
          <figure key={p.src}>
            <button type="button" onClick={() => setIndex(i)} aria-label={`View larger: ${en(p.caption)}`}>
              <img src={p.src} alt={en(p.alt)} width={1600} height={1066} loading="lazy" decoding="async" />
            </button>
            <figcaption>{en(p.caption)}</figcaption>
          </figure>
        ))}
      </div>
      <dialog ref={ref} className="gallery-dialog" aria-label="Photo" onClose={() => setIndex(null)} onClick={onClick} onKeyDown={onKeyDown}>
        {photo && index !== null && (
          <figure>
            <img src={photo.src} alt={en(photo.alt)} width={1600} height={1066} />
            <figcaption>
              <span>{en(photo.caption)}</span>
              <span className="gallery-count">{index + 1} / {photos.length}</span>
            </figcaption>
          </figure>
        )}
        <button type="button" className="gallery-close" aria-label="Close" onClick={() => ref.current?.close()}>✕</button>
        {photos.length > 1 && (
          <>
            <button type="button" className="gallery-nav gallery-prev" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
            <button type="button" className="gallery-nav gallery-next" aria-label="Next photo" onClick={() => step(1)}>›</button>
          </>
        )}
      </dialog>
    </>
  );
}
