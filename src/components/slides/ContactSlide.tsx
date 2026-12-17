import { useRef, useState } from 'react';
import { site } from '../../lib/site';
import { ActionContent } from '../home/Action';
import { Copy, Html, usePortfolio } from '../home/PortfolioContext';

export function ContactSlide() {
  const { t, ui } = usePortfolio();
  return (
    <section className="slide contact-slide" id="contact" data-slide data-card="contact" aria-labelledby="contact-title">
      <div className="slide-inner contact-inner">
        <div className="slide-text">
          <Copy k="contactHeading" as="h2" id="contact-title" className="slide-title" />
          <Copy k="contactCopy" as="p" className="slide-oneliner" />
        </div>
        <div className="slide-visual contact-actions">
          <EmailCopy />
          <nav className="socials" aria-label={ui.socialProfiles}>
            {site.socials.map(link => (
              <a key={link.url} className="selection-control" href={link.url} target="_blank" rel="noreferrer"><ActionContent html={link.label} /></a>
            ))}
            <a className="selection-control contact-cv" href="/assets/documents/Ashandi_Leonadi_CV_2026.pdf" target="_blank" rel="noopener" type="application/pdf"><ActionContent><Copy k="downloadCv" as="span" className="action-label" /></ActionContent></a>
          </nav>
        </div>
        <div className="colophon">
          <span>© <span id="year" suppressHydrationWarning>{new Date().getFullYear()}</span> {site.profile.name}</span>
          <Html html={t('footerNote')} />
          <a href="/credits/">{ui.credits}</a>
        </div>
      </div>
    </section>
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
