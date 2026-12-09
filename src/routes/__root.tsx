/// <reference types="vite/client" />
import type { ReactNode } from 'react';
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { NotFound } from '../components/NotFound';

// Runs before paint so the stored theme never flashes.
const themeScript = `(()=>{let t='dark';try{t=localStorage.getItem('ds.theme')||localStorage.getItem('portfolio-theme')||'dark'}catch{}document.documentElement.dataset.theme=['light','dark'].includes(t)?t:'dark'})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light dark' },
    ],
    links: [
      { rel: 'icon', href: '/assets/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/assets/apple-touch-icon.png' },
      { rel: 'manifest', href: '/site.webmanifest' },
      { rel: 'stylesheet', href: '/assets/folio/home.css' },
    ],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    // Theme and boot scripts set attributes on <html> before hydration.
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <HeadContent />
        {/* template.css must come after route stylesheets, as in the original cascade. */}
        <link rel="stylesheet" href="/assets/template.css" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
