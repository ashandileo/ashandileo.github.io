import type { CSSProperties, ReactNode } from 'react';
import { site } from '../../lib/site';
import { ScrollTopButton } from './ScrollTopButton';

/** Layout shared by the project, writing, credits, and 404 pages. */
export function ArticleShell({ heading, description, children, footer, heroSlug, workSlug, articleStyle, kicker, backTo }: { heading: string; description: string; children?: ReactNode; footer?: ReactNode; heroSlug?: string; workSlug?: string; articleStyle?: CSSProperties; kicker?: string;
  /** Slide id to return to, for pages that are not a project. */
  backTo?: string;
}) {
  const backSlug = workSlug ?? heroSlug;
  // Every way back leads to the slide this page was opened from, never the first one.
  const slideId = backSlug ? `work-${backSlug}` : backTo;
  const backHref = slideId ? `/#${slideId}` : '/';
  const note = footer ?? null;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main className="article-shell" id="main">
        <header className="article-topbar">
          <nav><a href={backHref}>← {site.profile.name}</a><a href="/#contact">Contact ↗</a></nav>
        </header>
        {heroSlug ? (
          <article data-work-hero={heroSlug} style={articleStyle}>
            {kicker && <p className="work-kicker" style={{ color: 'var(--accent)' }}>{kicker}</p>}
            <h1 id="work-title" tabIndex={-1}>{heading}</h1>
            <p className="work-one-liner">{description}</p>
            {children}
          </article>
        ) : (
          <>
            {workSlug ? <h1 id="work-title" tabIndex={-1}>{heading}</h1> : <h1>{heading}</h1>}
            <p>{description}</p>
            {children}
          </>
        )}
        <footer>{note}{note ? <br /> : null}<a href={backHref}>← Back to portfolio</a></footer>
      </main>
      <ScrollTopButton />
    </>
  );
}

export const articleHead = (heading: string, description: string, route: string) => ({
  meta: [{ title: `${heading} | ${site.profile.name}` }, { name: 'description', content: description }],
  links: [{ rel: 'canonical', href: new URL(route.replace(/^\//, ''), site.meta.url).href }],
});
