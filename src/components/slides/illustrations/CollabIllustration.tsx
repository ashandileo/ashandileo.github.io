import { BeforeAfter, Bar, Check, Cursor, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function CollabIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: one row at a time, slowly, the pencil working down the list.
    const rowsB = q('.ba-before .ba-line');
    const before = loop();
    rowsB.forEach(r => {
      const [bar, pen] = r.children;
      before.to(pen, { color: '#4B5563', scale: 1.3, duration: 0.15 })
        .to(bar, { backgroundColor: '#9CA3AF', duration: 0.6, ease: 'none' })
        .to(pen, { color: '#9CA3AF', scale: 1, duration: 0.15 })
        .to(bar, { backgroundColor: '#D1D5DB', duration: 0.2 }, '<');
    });

    // AFTER: tick all rows fast, one button press, a comment pops up beside them.
    const [stage] = q('.ba-after .ba-stage');
    const [cur] = q('.ba-after .ba-cursor');
    const checks = q('.ba-after .ba-check');
    const [btn] = q('.ba-collab .ba-button');
    const [bubble] = q('.ba-bubble');
    const tick = (on: boolean) => () => checks.forEach(c => c.classList.toggle('is-on', on));
    const after = loop();
    after.call(tick(false)).set(bubble, { opacity: 0, scale: 0.5 }).set(cur, { x: 4, y: stage.clientHeight - 14, opacity: 0 })
      .to(cur, { opacity: 1, duration: 0.2 });
    checks.forEach(c => {
      const p = pointAt(c, stage);
      after.to(cur, { x: p.x, y: p.y, duration: 0.22 }).call(() => c.classList.add('is-on')).fromTo(c, { scale: 1.4 }, { scale: 1, duration: 0.2 });
    });
    const b = pointAt(btn, stage);
    after.to(cur, { x: b.x, y: b.y, duration: 0.35 })
      .to(btn, { scale: 0.9, duration: 0.08, yoyo: true, repeat: 1 })
      .to(q('.ba-after .ba-bar').slice(0, 3), { backgroundColor: '#9CA3AF', duration: 0.15, yoyo: true, repeat: 1 })
      .to(bubble, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' })
      .to(cur, { opacity: 0, duration: 0.3, delay: 1.2 })
      .to(bubble, { opacity: 0, scale: 0.6, duration: 0.3 }, '<');
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'Edit one row at a time.',
        children: (
          <div className="ba-card">
            {[75, 60, 70, 55].map(w => <div key={w} className="ba-line"><Bar w={w} /><span className="ba-icon">✎</span></div>)}
          </div>
        ),
      }}
      after={{
        caption: 'Select many, act once, discuss in place.',
        children: (
          <>
          <div className="ba-card ba-collab">
            {[75, 60, 70].map(w => <div key={w} className="ba-line"><Check on /><Bar w={w} /></div>)}
            <span className="ba-button" />
            <span className="ba-bubble"><Bar w={80} /></span>
          </div>
          <Cursor />
          </>
        ),
      }}
    />
  );
}
