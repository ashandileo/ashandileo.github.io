import { BeforeAfter, Bar  } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function OfflineIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: signal flickers out, typed notes vanish behind an error.
    const [sigB] = q('.ba-before .ba-signal');
    const [err] = q('.ba-error');
    const barsB = q('.ba-before .ba-bar');
    const before = loop();
    before.set(err, { opacity: 0, scale: 0.4, color: '#9CA3AF' }).set(barsB, { scaleX: 0 })
      .to(barsB, { scaleX: 1, duration: 0.6, stagger: 0.4, ease: 'none' })
      .to(sigB.children, { opacity: 0.2, duration: 0.15, stagger: 0.12, yoyo: true, repeat: 3 }, 0)
      .to(err, { opacity: 1, scale: 1, color: '#DC2626', duration: 0.3, ease: 'back.out(2)' })
      .to(barsB, { scaleX: 0, duration: 0.3, stagger: 0.05 }, '<0.1')
      .to(err, { opacity: 0, duration: 0.3, delay: 1 });

    // AFTER: entries queue offline, then signal returns and they sync.
    const [badge] = q('.ba-after .ba-badge');
    const lines = q('.ba-after .ba-line');
    const dots = q('.ba-after .ba-dot');
    const [sync] = q('.ba-sync');
    const label = (t: string, c: string) => () => { badge.textContent = t; (badge as HTMLElement).style.background = c; };
    const after = loop();
    after.call(label('OFFLINE', '#9CA3AF')).set(lines, { opacity: 0, x: -8 }).set(dots, { backgroundColor: '#D1D5DB' }).set(sync, { opacity: 0, rotation: 0 })
      .to(lines, { opacity: 1, x: 0, duration: 0.35, stagger: 0.35, ease: 'power2.out' })
      .call(label('SYNCING', '#E07A3F'), [], '+=0.3')
      .to(sync, { opacity: 1, rotation: 360, duration: 0.9, ease: 'none' })
      .to(dots, { backgroundColor: '#3B82F6', duration: 0.2, stagger: 0.15 }, '<0.2')
      .call(label('SYNCED ✓', '#3B82F6'))
      .to([lines, sync], { opacity: 0, duration: 0.3, delay: 1.2 });
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'No signal, nothing saved.',
        children: (
          <div className="ba-card ba-phone">
            <span className="ba-signal is-off"><i /><i /><i /></span>
            <span className="ba-error">✕</span>
            <Bar w={70} /><Bar w={50} />
          </div>
        ),
      }}
      after={{
        caption: 'Saved offline, synced when signal returns.',
        children: (
          <div className="ba-card ba-phone">
            <span className="ba-badge">OFFLINE</span>
            {[80, 65, 75].map(w => <div key={w} className="ba-line"><i className="ba-dot" /><Bar w={w} /></div>)}
            <span className="ba-sync">⟳</span>
          </div>
        ),
      }}
    />
  );
}
