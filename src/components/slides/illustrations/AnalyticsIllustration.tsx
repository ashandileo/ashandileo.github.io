import { BeforeAfter } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

const BARS = [45, 80, 30, 65];

export function AnalyticsIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: guesses about usage.
    const marks = q('.ba-before .ba-qmark');
    const before = loop();
    before.set(marks, { opacity: 0, y: 4 })
      .to(marks, { opacity: 1, y: 0, duration: 0.3, stagger: 0.3 })
      .to(marks, { opacity: 0, duration: 0.3, delay: 1.2 });

    // AFTER: tracked feature events fill the usage chart.
    const bars = q('.ba-after .ba-chart i');
    const after = loop();
    after.set(bars, { scaleY: 0 })
      .to(bars, { scaleY: 1, duration: 0.5, stagger: 0.2, ease: 'back.out(1.6)' })
      .to(bars, { opacity: 0.3, duration: 0.3, delay: 1.4 })
      .set(bars, { opacity: 1 });
  });

  const chart = (after: boolean) => (
    <div className="ba-card ba-chart">
      {BARS.map((h, i) => after ? <i key={i} style={{ height: `${h}%` }} /> : <span key={i} className="ba-qmark">?</span>)}
    </div>
  );

  return (
    <BeforeAfter
      figureRef={ref}
      before={{ caption: 'Which features get used? Only guesses.', children: chart(false) }}
      after={{ caption: 'Amplitude feature events show real usage.', children: chart(true) }}
    />
  );
}
