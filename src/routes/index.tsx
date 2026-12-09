import { useEffect, useLayoutEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { absolute, pageTitle, site, structuredData } from '../lib/site';
import { createReveals } from '../lib/reveals';
import { PortfolioProvider, usePortfolio } from '../components/home/PortfolioContext';
import { Hero } from '../components/home/Hero';
import { BookDialog, ShelfProvider, WritingSection } from '../components/home/Writing';
import { AboutSection, ContactSection, ExperienceSection, ExpertiseSection } from '../components/home/Sections';
import { Customizer, loadCreativePreferences } from '../components/home/Customizer';
import { ColumnMeasure } from '../components/home/ColumnMeasure';

const { profile, meta } = site;
const imageUrl = absolute(meta.image);
const imageType = meta.image.endsWith('.png') ? 'image/png' : meta.image.endsWith('.webp') ? 'image/webp' : 'image/jpeg';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: 'description', content: meta.description },
      { name: 'author', content: profile.name },
      { name: 'theme-color', content: '#080808' },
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
    scripts: [
      // Runs before paint: saved type proportion and the boot (pre-entrance) state.
      { src: '/assets/folio/enhancements/boot.js' },
      { type: 'application/ld+json', children: structuredData() },
    ],
  }),
  component: () => (
    <PortfolioProvider>
      <Home />
    </PortfolioProvider>
  ),
});

/**
 * Entrance orchestration: apply saved style choices, wait for fonts and a visible tab,
 * then start the scroll reveals. The page is fully readable if any step fails.
 */
function useEntrance() {
  const { setReveals, onBeforeContentChange } = usePortfolio();
  useLayoutEffect(loadCreativePreferences, []);
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    (async () => {
      try {
        let fontTimer: ReturnType<typeof setTimeout> | undefined;
        await Promise.race([document.fonts.ready, new Promise(resolve => { fontTimer = setTimeout(resolve, 3000); })]);
        clearTimeout(fontTimer);
        // Do not spend the entrance in a background tab before the visitor sees it.
        if (document.hidden) await new Promise<void>(resolve => {
          const visible = () => {
            if (document.hidden) return;
            document.removeEventListener('visibilitychange', visible);
            resolve();
          };
          document.addEventListener('visibilitychange', visible);
        });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        if (cancelled) return;
        const reveals = createReveals({ reducedMotion: matchMedia('(prefers-reduced-motion: reduce)') });
        const unregister = onBeforeContentChange(reveals.stop);
        dispose = () => { unregister(); reveals.dispose(); };
        setReveals(reveals);
      } catch (error) {
        document.querySelectorAll('[data-reveal-pending]').forEach(target => target.removeAttribute('data-reveal-pending'));
        console.error('Entrance animation unavailable; showing the page without it.', error);
      } finally {
        document.documentElement.classList.remove('portfolio-boot');
      }
    })();
    return () => { cancelled = true; dispose?.(); setReveals(null); };
  }, [setReveals, onBeforeContentChange]);
}

function Home() {
  useEntrance();
  const { reveals } = usePortfolio();
  return (
    <ShelfProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <main data-portrait-mode={profile.portraitMode} className="folio" id="main">
        <ColumnMeasure />
        <Hero />
        <WritingSection />
        <ExperienceSection />
        <ExpertiseSection />
        <AboutSection />
        <ContactSection />
      </main>
      <BookDialog />
      {reveals && <Customizer reveals={reveals} />}
    </ShelfProvider>
  );
}
