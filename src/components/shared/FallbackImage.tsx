import { useEffect, useRef, type ImgHTMLAttributes } from 'react';

function mark(image: HTMLImageElement, failed: boolean) {
  image.classList.toggle('image-unavailable', failed);
  image.closest('.portrait-theme')?.classList.toggle('image-unavailable', failed);
}

/** An image that marks itself (and its portrait layer) when it fails, so CSS can show a fallback. */
export function FallbackImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null);
  // The image may have failed before hydration attached the error handler.
  useEffect(() => {
    const image = ref.current;
    if (image?.complete && !image.naturalWidth) mark(image, true);
  }, []);
  return <img ref={ref} {...props} onError={event => mark(event.currentTarget, true)} onLoad={event => mark(event.currentTarget, false)} />;
}
