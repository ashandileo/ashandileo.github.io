import { useEffect } from 'react';
import { useRouter } from '@tanstack/react-router';

/**
 * Turns plain same-site <a href> clicks into client-side navigation, so the page is never
 * reloaded and the music player keeps playing. Files (PDFs, licenses), new tabs, modified
 * clicks and same-page hash links keep the browser's default behaviour.
 */
export function ClientLinks() {
  const router = useRouter();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin) return;
      if (/\.[a-z0-9]+$/i.test(url.pathname) || url.pathname.startsWith('/assets/') || url.pathname === '/LICENSE') return;
      // Same page, only the hash changes: let the page scroll/route the hash itself.
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      void router.navigate({ href: url.pathname + url.search + url.hash });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [router]);
  return null;
}
