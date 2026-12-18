import { Arrow, BeforeAfter, Bar, Check  } from './BeforeAfter';
import { QrCode } from './QrCode';
import { useSceneLoop } from './useSceneLoop';

export function AuditIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: boxes ticked by hand, unevenly, one skipped.
    const checksB = q('.ba-before .ba-check');
    const [pencil] = q('.ba-before .ba-pencil');
    const before = loop();
    before.call(() => checksB.forEach(c => c.classList.remove('is-on')));
    [0, 1, 3].forEach((i, n) => {
      before.to(pencil, { rotation: -15, y: -3, duration: 0.2, yoyo: true, repeat: 3, ease: 'sine.inOut' }, n ? `+=${0.3 + n * 0.3}` : 0)
        .call(() => checksB[i].classList.add('is-on'))
        .fromTo(checksB[i], { scale: 1.4 }, { scale: 1, duration: 0.2 });
    });
    before.to({}, { duration: 1 });

    // AFTER: a scan line sweeps the QR tag, history dots stack up by themselves.
    const [line] = q('.ba-scanline');
    const [arrow] = q('.ba-after .ba-arrow');
    const dots = q('.ba-timeline .ba-dot');
    const after = loop();
    after.set(dots, { scale: 0, opacity: 0 })
      .fromTo(line, { top: '12%', opacity: 1 }, { top: '84%', duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' })
      .to(line, { opacity: 0, duration: 0.15 })
      .to(arrow, { x: 5, duration: 0.18, yoyo: true, repeat: 1 })
      .to(dots, { scale: 1, opacity: 1, duration: 0.3, stagger: 0.25, ease: 'back.out(2.5)' })
      .to(dots, { opacity: 0, duration: 0.3, delay: 1.2 });
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'Paper checklists, results vary by hand.',
        children: (
          <div className="ba-card ba-sheet">
            {[70, 55, 80, 60].map(w => <div key={w} className="ba-line"><Check /><Bar w={w} /></div>)}
            <span className="ba-icon ba-pencil">✎</span>
          </div>
        ),
      }}
      after={{
        caption: 'Scan the tag, condition history builds itself.',
        children: (
          <div className="ba-row">
            <div className="ba-card ba-tag-scan"><QrCode /><i className="ba-scanline" /></div>
            <Arrow />
            <div className="ba-card ba-timeline">{[0, 1, 2, 3].map(i => <i key={i} className={i === 3 ? 'ba-dot is-on' : 'ba-dot'} />)}</div>
          </div>
        ),
      }}
    />
  );
}
