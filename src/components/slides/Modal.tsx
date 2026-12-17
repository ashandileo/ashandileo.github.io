import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { usePortfolio } from '../home/PortfolioContext';

/** Content is always rendered (prerendered for search and no-JS); the closed dialog hides it. Native modal dialog styled like the story popup: Esc, close button and backdrop close it. */
export function Modal({ open, titleId, onClose, className, children }: { open: boolean; titleId: string; onClose: () => void; className?: string; children: ReactNode }) {
  const { ui } = usePortfolio();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    // Never let a click reach the card link or the deck's zoom handler.
    e.stopPropagation();
    if (e.target === e.currentTarget) ref.current?.close();
  };
  return (
    <dialog ref={ref} className={`story-dialog${className ? ` ${className}` : ''}`} aria-labelledby={titleId} onClose={onClose} onClick={onClick}>
      <div className="story-dialog-inner">
        <button type="button" className="story-dialog-close" aria-label={ui.close} onClick={() => ref.current?.close()}>✕</button>
        {children}
      </div>
    </dialog>
  );
}
