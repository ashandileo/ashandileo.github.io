import { Arrow, BeforeAfter, Bar, Cursor, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

const FIELDS = [50, 40, 60];

export function FormBuilderIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: the admin clicks "+ field" again and again, building the form by hand.
    const [stageB] = q('.ba-before .ba-stage');
    const [curB] = q('.ba-before .ba-cursor');
    const [add] = q('.ba-add');
    const rowsB = q('.ba-before .ba-builder .ba-fieldrow');
    const before = loop();
    const a = pointAt(add, stageB);
    before.set(rowsB, { opacity: 0, y: -6 }).set(curB, { opacity: 1, x: a.x + 18, y: a.y + 14 });
    rowsB.forEach(r => {
      before.to(curB, { x: a.x, y: a.y, duration: 0.45 })
        .to(add, { scale: 0.9, duration: 0.08, yoyo: true, repeat: 1 })
        .to(r, { opacity: 1, y: 0, duration: 0.3 })
        .to(r.querySelector('.ba-bar'), { scaleX: 1, duration: 0.6, ease: 'none', startAt: { scaleX: 0 } })
        .to(curB, { x: a.x + 18, y: a.y + 14, duration: 0.3 });
    });
    before.to(rowsB, { opacity: 0, duration: 0.3, delay: 0.8 });

    // AFTER: a photo of the paper form is uploaded, AI scans it, the form builds itself.
    const [photo] = q('.ba-photo');
    const [line] = q('.ba-after .ba-scanline');
    const [spark] = q('.ba-spark');
    const [arrow] = q('.ba-after .ba-arrow');
    const rowsA = q('.ba-after .ba-builder .ba-fieldrow');
    const [ready] = q('.ba-after .ba-badge');
    const after = loop();
    after.set(photo, { opacity: 0, y: 14, rotation: -4 }).set(rowsA, { opacity: 0, x: -8 }).set([ready, spark], { opacity: 0, scale: 0.5 }).set(line, { opacity: 0 })
      .to(photo, { opacity: 1, y: 0, rotation: -4, duration: 0.45, ease: 'power2.out' })
      .fromTo(line, { top: '10%', opacity: 1 }, { top: '86%', duration: 0.55, yoyo: true, repeat: 1, ease: 'sine.inOut' })
      .to(spark, { opacity: 1, scale: 1, rotation: 90, duration: 0.4, ease: 'back.out(2)' }, '<0.3')
      .to(line, { opacity: 0, duration: 0.15 })
      .to(arrow, { x: 5, duration: 0.18, yoyo: true, repeat: 1 })
      .to(rowsA, { opacity: 1, x: 0, duration: 0.3, stagger: 0.15, ease: 'power2.out' })
      .to(ready, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' })
      .to([photo, rowsA, ready, spark], { opacity: 0, duration: 0.35, delay: 1.3 });
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'Admins rebuild each paper form by hand, field by field.',
        children: (
          <>
            <div className="ba-card ba-builder">
              {FIELDS.map(w => <div key={w} className="ba-fieldrow"><Bar w={w} /><i className="ba-field" /></div>)}
              <span className="ba-add">+ field</span>
            </div>
            <Cursor />
          </>
        ),
      }}
      after={{
        caption: 'Upload a photo or PDF, AI builds the form, ready to use.',
        children: (
          <div className="ba-row">
            <div className="ba-card ba-photo">
              {[0, 1, 2].map(i => <div key={i} className="ba-line"><Bar w={40} /><Bar w={60} /></div>)}
              <i className="ba-scanline" />
              <span className="ba-spark">✦</span>
            </div>
            <Arrow />
            <div className="ba-card ba-builder">
              <span className="ba-badge">READY</span>
              {FIELDS.map(w => <div key={w} className="ba-fieldrow"><Bar w={w} /><i className="ba-field" /></div>)}
            </div>
          </div>
        ),
      }}
    />
  );
}
