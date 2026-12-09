import { useRef, useState } from 'react';
import { site } from '../../lib/site';
import { ActionContent } from './Action';
import { Copy, Html, usePortfolio } from './PortfolioContext';
import { CopyAction, MarginNote } from './Writing';
import { companyHTML } from '../../lib/site';

export function ExperienceSection() {
  const { t } = usePortfolio();
  return (
    <section className="section experience-section" id="experience" aria-labelledby="experience-title">
      <div className="section-heading has-subtitle">
        <div className="section-heading-copy">
          <Copy k="experienceHeading" as="h2" id="experience-title" />
          <Copy k="experienceIntro" as="p" className="section-intro" />
        </div>
        <Copy k="experienceAside" className="section-aside" />
      </div>
      <div className="experience-list">
        {site.experience.map((item, i) => (
          <article className="experience-item" key={i}>
            <span className="experience-period">{item.period}</span>
            <div className="experience-copy">
              <Html as="h3" html={companyHTML(item.companyId)} />
              <p className="experience-role">{item.role}</p>
              <Html as="p" html={t(`experience${i}Summary`)} />
              {item.highlights && (
                <ul className="experience-highlights">
                  {item.highlights.map((_, j) => <Html as="li" key={j} html={t(`experience${i}Highlight${j}`)} />)}
                </ul>
              )}
              {item.recommendation && (
                <figure className="experience-recommendation">
                  <blockquote><Html as="p" html={t(`experience${i}RecommendationQuote`)} /></blockquote>
                  <figcaption>
                    <span className="experience-recommendation-author">{item.recommendation.author}</span>, {item.recommendation.title} ·{' '}
                    <Html as="a" href={item.recommendation.letter} target="_blank" rel="noreferrer" html={t(`experience${i}RecommendationLink`)} />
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

export function ExpertiseSection() {
  const { t } = usePortfolio();
  return (
    <section className="section expertise-section" id="expertise" aria-labelledby="expertise-title">
      <div className="section-heading has-subtitle">
        <div className="section-heading-copy">
          <Copy k="expertiseHeading" as="h2" id="expertise-title" />
          <Copy k="expertiseIntro" as="p" className="section-intro" />
        </div>
      </div>
      <div className="expertise-list">
        {site.expertise.map((_, i) => (
          <div className="expertise-item" key={i}>
            <Html as="h3" html={t(`expertise${i}Title`)} />
            <Html as="p" html={t(`expertise${i}Description`)} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section className="section about-section" id="about" aria-labelledby="about-title">
      <div className="section-heading"><Copy k="aboutHeading" as="h2" id="about-title" /></div>
      <div className="section-body">
        <div className="text-stack"><Copy k="aboutOne" as="p" /><Copy k="aboutTwo" as="p" /></div>
        <div className="section-actions">
          <CopyAction k="linkedinHistory" className="text-link" href={site.profile.experienceUrl} />
          <CopyAction k="viewCv" className="text-link" href="/assets/documents/Ashandi_Leonadi_CV_2026.pdf" external={false} target="_blank" rel="noopener" type="application/pdf" />
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const { t } = usePortfolio();
  return (
    <footer className="section contact-section annotated" id="contact">
      <div className="section-heading">
        <div className="section-heading-copy">
          <Copy k="contactHeading" as="h2" />
          <div className="text-stack">
            <Copy k="contactCopy" as="p" />
            <MarginNote k="noteContact" side="left" index={4} />
          </div>
        </div>
      </div>
      <div className="section-body">
        <div className="section-actions">
          <EmailCopy />
          <nav className="socials" aria-label="Social profiles">
            {site.socials.map(link => (
              <a key={link.url} className="selection-control" href={link.url} target="_blank" rel="noreferrer"><ActionContent html={link.label} /></a>
            ))}
          </nav>
        </div>
      </div>
      <div className="colophon">
        <span>© <span id="year" suppressHydrationWarning>{new Date().getFullYear()}</span> {site.profile.name}</span>
        <Html html={t('footerNote')} />
        <a href="/credits/">Credits</a>
      </div>
    </footer>
  );
}

/** Copies the address; if the clipboard is unavailable, selects it for manual copying. */
function EmailCopy() {
  const { ui } = usePortfolio();
  const { email } = site.profile;
  const [status, setStatus] = useState('');
  const address = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setStatus(ui.copied);
      timer.current = setTimeout(() => setStatus(''), 2000);
    } catch {
      const selection = getSelection();
      if (!selection || !address.current) { setStatus(`${ui.copyManual} ${email}`); return; }
      const range = document.createRange();
      range.selectNodeContents(address.current);
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus(ui.copySelected);
    }
  };
  return (
    <div className="email-copy">
      <button type="button" className="email-link selection-control" aria-label={`${ui.copyEmail}: ${email}`} onClick={copy}>
        <ActionContent>
          <span className="action-label" ref={address}>{email}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></svg>
        </ActionContent>
      </button>
      <span className="email-copy-status" role="status">{status}</span>
    </div>
  );
}
