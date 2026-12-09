import { useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Icon } from '../components/Icon';
import {
  absolute, articleURL, companyHTML, copy, pageTitle, runtimeDataScript, site, structuredData,
} from '../lib/site';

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
      { src: '/assets/folio/enhancements/boot.js' },
      { children: runtimeDataScript() },
      { type: 'application/ld+json', children: structuredData() },
    ],
  }),
  component: Home,
});

/**
 * The interactive layer (book shelf, language switcher, portrait, motion, customizer)
 * is the existing vanilla runtime. It starts after React hydrates so it never fights
 * hydration over the DOM it enhances.
 */
function useLegacyRuntime() {
  useEffect(() => {
    const w = window as Window & { __folioStarted?: boolean };
    if (w.__folioStarted) return;
    w.__folioStarted = true;
    const add = (src: string, type?: string) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false; // keep execution order
      if (type) script.type = type;
      document.body.append(script);
    };
    add('/assets/folio/recovery.js');
    add('/assets/folio/home.js');
    add('/assets/folio/enhancements/main.js', 'module');
  }, []);
}

/** Element whose content is pre-rendered authored HTML (escaped in lib/site). */
const Html = ({ as: Tag = 'span', html, ...rest }: { as?: 'span' | 'p' | 'h2' | 'h3' | 'li' | 'a' | 'div'; html: string } & Record<string, unknown>) => (
  <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />
);
const C = ({ k, as = 'span', ...rest }: { k: string; as?: 'span' | 'p' | 'h2' | 'a' } & Record<string, unknown>) => (
  <Html as={as} html={copy(k)} data-copy={k} {...rest} />
);

const arrow = <Icon name="arrow-up-right" />;
const check = <Icon name="check" />;

function Home() {
  useLegacyRuntime();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main data-portrait-mode={profile.portraitMode} className="folio" id="main">
        <div className="column-measure" aria-hidden="true"><span id="column-width">600 px</span></div>
        <Intro />
        <section className="section writing-section annotated" id="writing" aria-labelledby="writing-title">
          <div className="section-heading">
            <C k="writingHeading" as="h2" id="writing-title" />
            <C k="allWriting" as="a" className="section-aside" href={profile.writingUrl} target="_blank" rel="noreferrer" />
          </div>
          <C k="writingIntro" as="p" className="section-intro" />
          <C k="noteShelf" className="margin-note note-right" aria-hidden="true" />
          <div className="writing-shelf" id="writing-shelf" role="region" aria-label={`Published articles by ${profile.name}`}>
            <div className="book-stage" id="book-stage"><div className="book-lineup" id="book-lineup" /></div>
            <div className="shelf-toolbar" id="shelf-toolbar" hidden>
              <C k="shelfHint" className="shelf-hint" />
              <div className="shelf-navigation">
                <span className="book-counter" id="book-counter">01 / 03</span>
                <button type="button" className="icon-button" id="book-prev" aria-label="Previous article"><Icon name="arrow-left" /></button>
                <button type="button" className="icon-button" id="book-next" aria-label="Next article"><Icon name="arrow-right" /></button>
              </div>
            </div>
            <p id="shelf-announcement" lang="en" className="sr-only" role="status" aria-live="polite" />
            <div className="shelf-fallback" id="shelf-fallback">
              {site.articles.map(article => (
                <a key={article.slug} href={articleURL(article)} {...(article.url ? { target: '_blank', rel: 'noreferrer' } : {})}>{article.title} {arrow}</a>
              ))}
            </div>
          </div>
        </section>
        <Experience />
        <section className="section expertise-section" id="expertise" aria-labelledby="expertise-title">
          <div className="section-heading"><C k="expertiseHeading" as="h2" id="expertise-title" /></div>
          <C k="expertiseIntro" as="p" className="section-intro" />
          <div className="expertise-list">
            {site.expertise.map((item, i) => (
              <div className="expertise-item" key={i}>
                <h3 data-copy={`expertise${i}Title`}>{item.title[0]}</h3>
                <p data-copy={`expertise${i}Description`}>{item.description[0]}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="section about-section" id="about" aria-labelledby="about-title">
          <div className="section-heading"><C k="aboutHeading" as="h2" id="about-title" /></div>
          <C k="aboutOne" as="p" />
          <C k="aboutTwo" as="p" />
          <C k="linkedinHistory" as="a" className="text-link" href={profile.experienceUrl} target="_blank" rel="noreferrer" />
          <C k="viewCv" as="a" className="text-link" href="/assets/documents/Ashandi_Leonadi_CV_2026.pdf" target="_blank" rel="noopener" type="application/pdf" />
        </section>
        <Contact />
      </main>
      <BookDialog />
    </>
  );
}

function Intro() {
  const portraitLayer = (theme: 'light' | 'dark') => (
    <div className={`portrait-theme portrait-${theme}`} aria-hidden="true">
      <img
        src={theme === 'light' ? profile.portrait : profile.portraitDark}
        sizes="(max-width: 680px) 336px, 360px" width={1254} height={1254} alt=""
        className="portrait-fallback" decoding="async" {...(theme === 'light' ? { fetchPriority: 'high' as const } : {})}
      />
      <span className="portrait-sprite is-active" data-layer="a" />
      <span className="portrait-sprite" data-layer="b" />
    </div>
  );
  const localeItem = (locale: string, label: string, lang: string) => (
    <button type="button" role="menuitemradio" aria-checked="false" data-locale={locale} lang={lang}><span>{label}</span>{check}</button>
  );
  return (
    <header className="intro" id="top">
      <div className="masthead">
        <span className="place">{profile.location} <span className="quiet">/</span> <time id="jakarta-time" aria-label="Local time">{profile.timeLabel}</time></span>
        <div className="page-controls">
          <div className="language-picker">
            <button type="button" className="language-toggle" id="language-toggle" aria-haspopup="menu" aria-expanded="false" aria-controls="language-menu" aria-label="Language">
              <Icon name="language" /><span id="current-language">EN</span><Icon name="chevron-down" />
            </button>
            <div className="language-menu" id="language-menu" role="menu" aria-label="Language" hidden>
              <span className="menu-heading" id="language-heading">Language</span>
              <button type="button" role="menuitemradio" aria-checked="true" data-locale="auto">
                <span><span id="auto-label">Automatic</span><small id="auto-language">Browser language</small></span>{check}
              </button>
              <div className="menu-divider" role="separator" />
              {localeItem('en', 'English', 'en')}
              {localeItem('id', 'Bahasa Indonesia', 'id')}
              {localeItem('zh', '简体中文', 'zh-Hans')}
            </div>
          </div>
          <span className="control-divider" aria-hidden="true" />
          <button type="button" className="theme-control" id="theme-toggle" aria-label="Switch to dark mode" aria-pressed="false">
            <Icon name="sun" size={18} className="theme-icon icon-sun" />
            <Icon name="moon" size={18} className="theme-icon icon-moon" />
            <span className="control-tooltip" id="theme-label">Dark mode</span>
          </button>
        </div>
      </div>
      <div className="portrait-line annotated">
        <figure className="portrait" id="portrait" data-gaze="center" role="img" aria-label={`Portrait of ${profile.name}, following the cursor`}>
          {portraitLayer('light')}
          {portraitLayer('dark')}
        </figure>
        <div className="portrait-atmosphere">
          <div className="starfield" aria-hidden="true">
            {['a', 'b', 'c', 'd', 'e'].map(s => <i key={s} className={`star star-${s}`} />)}
            <i className="shooting-star shooting-one" /><i className="shooting-star shooting-two" />
          </div>
          <p className="slogan">{profile.slogan}</p>
        </div>
        <C k="notePortrait" className="margin-note note-left" aria-hidden="true" />
      </div>
      <div className="name-block annotated">
        <h1>{profile.name}</h1>
        <C k="role" as="p" className="role" />
        <C k="noteType" className="margin-note note-right" aria-hidden="true" />
      </div>
      <div className="intro-copy">
        <C k="introOne" as="p" /><C k="introTwo" as="p" /><C k="introThree" as="p" />
      </div>
      <div className="intro-actions">
        <C k="letsTalk" as="a" className="contact-link" href={`mailto:${profile.email}?subject=Let%27s%20make%20something`} />
        <button className="notes-toggle" id="notes-toggle" type="button" aria-pressed="false">
          <Icon name="viewfinder-circle" /><C k="openNotes" />
        </button>
      </div>
    </header>
  );
}

function Experience() {
  return (
    <section className="section experience-section" id="experience" aria-labelledby="experience-title">
      <div className="section-heading">
        <C k="experienceHeading" as="h2" id="experience-title" />
        <C k="experienceAside" className="section-aside" />
      </div>
      <C k="experienceIntro" as="p" className="section-intro" />
      <div className="experience-list">
        {site.experience.map((item, i) => (
          <article className="experience-item" key={i}>
            <span className="experience-period">{item.period}</span>
            <div className="experience-copy">
              <Html as="h3" html={companyHTML(item.companyId)} />
              <p className="experience-role">{item.role}</p>
              <p data-copy={`experience${i}Summary`}>{item.summary[0]}</p>
              {item.highlights && (
                <ul className="experience-highlights">
                  {item.highlights.map((h, j) => <li key={j} data-copy={`experience${i}Highlight${j}`}>{h[0]}</li>)}
                </ul>
              )}
              {item.recommendation && (
                <figure className="experience-recommendation">
                  <blockquote><p data-copy={`experience${i}RecommendationQuote`}>{item.recommendation.quote[0]}</p></blockquote>
                  <figcaption>
                    <span className="experience-recommendation-author">{item.recommendation.author}</span>, {item.recommendation.title} ·{' '}
                    <a href={item.recommendation.letter} target="_blank" rel="noreferrer" data-copy={`experience${i}RecommendationLink`}>{item.recommendation.letterLabel[0]}</a>
                  </figcaption>
                </figure>
              )}
              {item.stack && <ul className="experience-stack">{item.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>}
              <span className="experience-location">{item.location}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  return (
    <footer className="section contact-section annotated" id="contact">
      <C k="noteContact" className="margin-note note-left" aria-hidden="true" />
      <C k="contactHeading" as="h2" />
      <C k="contactCopy" as="p" />
      <a className="email-link" href={`mailto:${profile.email}?subject=Project%20inquiry`}>{profile.email} <span aria-hidden="true">{arrow}</span></a>
      <nav className="socials" aria-label="Social profiles">
        {site.socials.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} {arrow}</a>)}
      </nav>
      <div className="colophon">
        <span>© <span id="year">2026</span> {profile.name}</span>
        <C k="footerNote" />
        <a href="/credits/">Credits</a>
      </div>
    </footer>
  );
}

const rotateIcon = (
  <svg className="hero-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
    <path d="M19 11a7 7 0 1 0-2 6M19 5v6h-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function BookDialog() {
  return (
    <dialog className="book-dialog" id="book-dialog" aria-labelledby="dialog-title">
      <button type="button" className="dialog-close" id="book-close" aria-label="Close article preview">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /></svg>
      </button>
      <div className="book-dialog-inner">
        <div className="book-inspection">
          <div className="inspection-visual">
            <div className="inspection-stage" id="inspection-stage" aria-label="Article cover"><div id="inspection-book" /></div>
            <div className="rotate-actions">
              <button type="button" className="icon-button" id="rotate-left" aria-label="Rotate cover left">{rotateIcon}</button>
              <C k="rotateHint" />
              <button type="button" className="icon-button" id="rotate-right" aria-label="Rotate cover right">{rotateIcon}</button>
            </div>
          </div>
          <div className="inspection-copy">
            <span className="book-kicker" id="dialog-category" />
            <h2 id="dialog-title" lang="en" />
            <p id="dialog-description" />
            <span className="byline" id="dialog-byline" />
            <C k="readArticle" as="a" className="read-article" id="dialog-read" href={profile.writingUrl} target="_blank" rel="noreferrer" />
          </div>
        </div>
      </div>
    </dialog>
  );
}

