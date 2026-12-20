import { createFileRoute } from '@tanstack/react-router';
import { absolute, pageTitle, site, structuredData } from '../lib/site';
import { PortfolioProvider } from '../components/shared/PortfolioContext';
import { SlideDeck } from '../components/slides/SlideDeck';

const { profile, meta } = site;
const imageUrl = absolute(meta.image);
const imageType = meta.image.endsWith('.png') ? 'image/png' : meta.image.endsWith('.webp') ? 'image/webp' : 'image/jpeg';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: 'description', content: meta.description },
      { name: 'author', content: profile.name },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: profile.name },
      { property: 'og:title', content: pageTitle },
      { property: 'og:description', content: meta.description },
      { property: 'og:url', content: meta.url },
      { property: 'og:image', content: imageUrl },
      { property: 'og:image:type', content: imageType },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: meta.description },
      { property: 'og:locale', content: 'en_US' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: pageTitle },
      { name: 'twitter:description', content: meta.description },
      { name: 'twitter:image', content: imageUrl },
      { name: 'twitter:image:alt', content: meta.description },
    ],
    links: [
      { rel: 'canonical', href: meta.url },
      { rel: 'preload', href: '/assets/fonts/inter-latin-variable.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: '/assets/folio/enhancements/styles.css' },
      { rel: 'stylesheet', href: '/assets/folio/enhancements/golden.css' },
      { rel: 'stylesheet', href: '/assets/folio/enhancements/typography.css' },
    ],
    // The stage color must be there before the deck is parsed, or the first paint flashes cream.
    styles: [{ children: 'html:root{background:#16130F}' }],
    scripts: [
      { type: 'application/ld+json', children: structuredData() },
    ],
  }),
  component: () => (
    <PortfolioProvider>
      <Home />
    </PortfolioProvider>
  ),
});

function Home() {
  return <SlideDeck />;
}
