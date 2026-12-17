/// <reference types="vite/client" />
import type { ReactNode } from 'react';
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { NotFound } from '../components/NotFound';

import themeCss from '../styles/theme.css?url';
import mockupsCss from '../styles/mockups.css?url';
import teazziCss from '../styles/teazzi.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light' },
      { name: 'theme-color', content: '#FAF6EF' },
    ],
    links: [
      { rel: 'icon', href: '/assets/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/assets/apple-touch-icon.png' },
      { rel: 'manifest', href: '/site.webmanifest' },
      { rel: 'stylesheet', href: '/assets/folio/home.css' },
      { rel: 'stylesheet', href: themeCss },
      { rel: 'stylesheet', href: mockupsCss },
      { rel: 'stylesheet', href: teazziCss },
    ],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    // The boot script sets attributes on <html> before hydration.
    <html lang="en" suppressHydrationWarning>
      <head>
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
