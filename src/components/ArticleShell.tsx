import type { ReactNode } from 'react';
import { site } from '../lib/site';

/** Layout shared by the project, writing, credits, and 404 pages. */
export function ArticleShell({ heading, description, children, footer }: { heading: string; description: string; children?: ReactNode; footer?: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main className="article-shell" id="main">
        <header>
          <nav><a href="/">← {site.profile.name}</a><a href="/#contact">Contact ↗</a></nav>
        </header>
        <h1>{heading}</h1>
        <p>{description}</p>
        {children}
        <footer>{footer ?? 'Sample content. Replace it with your own story.'}<br /><a href="/">← Back to portfolio</a></footer>
      </main>
    </>
  );
}

export const articleHead = (heading: string, description: string, route: string) => ({
  meta: [{ title: `${heading} | ${site.profile.name}` }, { name: 'description', content: description }],
  links: [{ rel: 'canonical', href: new URL(route.replace(/^\//, ''), site.meta.url).href }],
});
