import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { escapeHTML, site } from '../../lib/site';
import { uiStrings } from '../../lib/i18n';
import { splitText, type Split } from '../../vendor/text-split.js';
import { ActionContent } from './Action';
import { Masthead } from './Masthead';
import { Portrait } from './Portrait';
import { Copy, usePortfolio, type TypeMetrics } from './PortfolioContext';
import { MarginNote } from './Writing';

export function Hero() {
  const { lang, typeMetrics, creative } = usePortfolio();
  return (
    <header className="intro" id="top">
      <Masthead />
      <div className="portrait-line annotated">
        <Portrait />
        <div className="portrait-atmosphere">
          <div className="starfield" aria-hidden="true">
            {['a', 'b', 'c', 'd', 'e'].map(s => <i key={s} className={`star star-${s}`} />)}
            <i className="shooting-star shooting-one" /><i className="shooting-star shooting-two" />
          </div>
          <p className="slogan">{site.profile.slogan}</p>
          <div className="hero-message-actions">
            <CreativeSwitch />
            <MessageTrigger />
          </div>
        </div>
        <MarginNote k="notePortrait" side="left" index={1} />
      </div>
      <div className="name-block annotated">
        <h1>{site.profile.name}</h1>
        <Copy k="role" as="p" className="role" />
        <TypeNote lang={lang} metrics={typeMetrics} creative={creative} />
      </div>
      <div className="intro-copy">
        <Copy k="introOne" as="p" /><Copy k="introTwo" as="p" /><Copy k="introThree" as="p" />
      </div>
    </header>
  );
}

/** Margin note 02 states the live body-type size; before creative mode opens it shows the authored text. */
function TypeNote({ lang, metrics, creative }: { lang: keyof typeof uiStrings; metrics: TypeMetrics | null; creative: boolean }) {
  if (!metrics) return <MarginNote k="noteType" side="right" index={2} html={undefined} />;
  const [title, body] = uiStrings[lang].typeNote;
  return (
    <span className="margin-note note-right" id="creative-note-2" lang={lang} aria-hidden={!creative}
      dangerouslySetInnerHTML={{ __html: `<b>${escapeHTML(title)}</b>${escapeHTML(body(metrics.size, metrics.leading))}` }} />
  );
}

function measureType(): TypeMetrics {
  const style = getComputedStyle(document.querySelector('.intro-copy > p')!);
  return { size: Math.round(parseFloat(style.fontSize) * 10) / 10, leading: Math.round(parseFloat(style.lineHeight) * 10) / 10 };
}

/**
 * Creative mode reveals the margin notes. Their lines animate in and reverse on close,
 * so the split text animation is imperative; visibility state lives in React.
 */
function CreativeSwitch() {
  const { creative, setCreative, setTypeMetrics, onBeforeContentChange } = usePortfolio();
  const controller = useRef<{ setEnabled(enabled: boolean): void } | null>(null);
  const creativeRef = useRef(creative);
  creativeRef.current = creative;

  useEffect(() => {
    const root = document.documentElement;
    const notes = () => [...document.querySelectorAll<HTMLElement>('.margin-note')];
    const entrances = new Map<HTMLElement, { split: Split; animations: Animation[] }>();
    const finish = () => {
      for (const { split, animations } of entrances.values()) {
        animations.forEach(animation => animation.cancel());
        split.revert();
      }
      entrances.clear();
    };
    const updateTypeNote = (sync = false) => {
      finish();
      const metrics = measureType();
      if (sync) flushSync(() => setTypeMetrics(metrics)); else setTypeMetrics(metrics);
    };
    let revision = 0;
    let cleanupTimer: ReturnType<typeof setTimeout> | undefined;

    function setEnabled(enabled: boolean) {
      const current = ++revision;
      clearTimeout(cleanupTimer);
      const wasOpen = root.classList.contains('notes-open');
      root.dataset.creativeMode = enabled ? 'on' : 'off';
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || (!enabled && !wasOpen)) {
        finish();
        root.classList.toggle('notes-open', enabled);
        flushSync(() => setCreative(enabled));
        if (enabled) updateTypeNote(true);
        return;
      }
      if (enabled && !wasOpen) {
        finish();
        root.classList.add('notes-open');
        flushSync(() => setCreative(true));
        updateTypeNote(true);
      } else {
        flushSync(() => setCreative(enabled));
      }
      // Notes must hold their final text before they are split into lines.
      const running: Promise<unknown>[] = [];
      for (const note of notes()) {
        let entry = entrances.get(note);
        if (!entry) {
          const split = splitText(note, { type: ['lines'] });
          const animations = split.lines.map((line, index) => {
            const delay = 60 + Math.min(index * 30, 180);
            const animation = line.animate([
              { opacity: 0, transform: 'translateY(4px)', filter: 'blur(1.5px)' },
              { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
            ], { duration: 180, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
            animation.pause();
            animation.currentTime = enabled ? 0 : delay + 180;
            return animation;
          });
          entry = { split, animations };
          entrances.set(note, entry);
        }
        for (const animation of entry.animations) {
          // Reverse the same timeline, preserving intermediate opacity and position.
          animation.updatePlaybackRate(enabled ? 1 : -1.35);
          animation.play();
          running.push(animation.finished);
        }
      }
      Promise.allSettled(running).then(() => {
        if (current !== revision || enabled) return;
        root.classList.remove('notes-open');
        // Keep the transparent line frames while the note wrapper fades out;
        // reverting now would flash the original text.
        cleanupTimer = setTimeout(() => { if (current === revision) finish(); }, 360);
      });
    }

    controller.current = { setEnabled };
    root.dataset.creativeMode = 'off';
    const unregister = onBeforeContentChange(finish);
    const onLayoutChange = () => { if (root.dataset.creativeMode === 'on') updateTypeNote(); };
    const proportion = new MutationObserver(onLayoutChange);
    proportion.observe(root, { attributes: true, attributeFilter: ['data-proportion'] });
    const resize = new ResizeObserver(onLayoutChange);
    resize.observe(document.querySelector('.intro-copy')!);
    return () => {
      unregister();
      proportion.disconnect();
      resize.disconnect();
      clearTimeout(cleanupTimer);
      finish();
      controller.current = null;
    };
  }, [setCreative, setTypeMetrics, onBeforeContentChange]);

  // A language change rewrites the note copy; restate the type facts in the new language.
  const { lang } = usePortfolio();
  useEffect(() => {
    if (document.documentElement.dataset.creativeMode === 'on') setTypeMetrics(measureType());
  }, [lang, setTypeMetrics]);

  const noteIds = [1, 2, 3, 4].map(i => `creative-note-${i}`).join(' ');
  return (
    <span className="creative-switch-group">
      <button
        id="notes-toggle" className="creative-switch selection-control" type="button" role="switch"
        aria-label="Creative mode" aria-controls={noteIds} aria-checked={creative}
        onClick={() => controller.current?.setEnabled(!creativeRef.current)}
      >
        <ActionContent><span className="creative-switch-track action-label" aria-hidden="true"><span /></span></ActionContent>
      </button>
      <span className="creative-switch-tooltip" aria-hidden="true">Creative mode</span>
    </span>
  );
}

/** Scrolls to the contact section, settling the entrance animations on the way. */
function MessageTrigger() {
  const { ui, reveals } = usePortfolio();
  return (
    <a
      className="message-trigger selection-control" href="#contact"
      onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const contact = document.querySelector<HTMLElement>('#contact');
        if (!contact) return;
        event.preventDefault();
        if (location.hash !== '#contact' && /^https?:$/.test(location.protocol)) history.pushState(null, '', '#contact');
        reveals?.prepareNavigation(contact);
        requestAnimationFrame(() => {
          contact.setAttribute('tabindex', '-1');
          contact.focus({ preventScroll: true });
          contact.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
        });
      }}
    >
      <ActionContent html={escapeHTML(ui.sendMessage)} />
    </a>
  );
}
