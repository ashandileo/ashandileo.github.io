import { useEffect, useState } from 'react';

/** Floating button that returns to the top once the reader has scrolled past the first screen. */
export function ScrollTopButton() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <button type="button" className="scroll-top" data-visible={visible} aria-label="Scroll to top" tabIndex={visible ? 0 : -1} onClick={toTop}>↑</button>
  );
}
