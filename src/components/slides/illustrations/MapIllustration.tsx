import { BeforeAfter, Bar, Cursor, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function MapIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    const [beforeStage, afterStage] = q('.ba-stage');
    const [cb, ca] = q('.ba-cursor');
    const tables = q('.ba-table');
    const pin = q('.ba-pin.is-on')[0];
    const drawer = q('.ba-drawer')[0];
    const drawerBars = q('.ba-drawer .ba-bar');
    const at = (el: Element, stage: Element) => { const p = pointAt(el, stage); return { x: p.x - 2, y: p.y - 2 }; };

    // BEFORE: an endless hunt, cursor hopping table to table, row by row.
    const before = loop();
    const home = at(tables[0], beforeStage);
    before.set(cb, { ...home, opacity: 1 });
    [0, 1, 2, 1, 0, 2].forEach((t, i) => {
      const row = tables[t].querySelectorAll('.ba-bar')[i % 3];
      before.to(cb, { ...at(row, beforeStage), duration: 0.4 })
        .to(row, { backgroundColor: '#6B7280', duration: 0.1 })
        .to(row, { backgroundColor: '#D1D5DB', duration: 0.25, delay: 0.2 });
    });
    before.to(cb, { ...home, duration: 0.4 }); // glide home so the loop has no jump

    // AFTER: one click on the pin, the drawer opens, then closes for the next pick.
    const after = loop();
    after.set(ca, { opacity: 0, x: 0, y: 0 })
      .set(drawer, { opacity: 0, x: -12 })
      .set(drawerBars, { scaleX: 0 })
      .set(ca, { x: 8, y: afterStage.clientHeight - 16 })
      .to(ca, { opacity: 1, duration: 0.25 })
      .to(ca, { ...at(pin, afterStage), duration: 0.5, ease: 'power2.out' })
      .to(ca, { scale: 0.85, duration: 0.08, yoyo: true, repeat: 1 })
      .to(pin, { scale: 1.25, duration: 0.15, yoyo: true, repeat: 1 }, '<')
      .to(drawer, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' })
      .to(drawerBars, { scaleX: 1, duration: 0.3, stagger: 0.08, ease: 'power2.out' }, '-=0.2')
      .to(ca, { opacity: 0, duration: 0.3, delay: 1 })
      .to(drawer, { opacity: 0, x: -12, duration: 0.3 });
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'Cross-checking tables to find one vehicle.',
        children: (
          <>
            <div className="ba-tables">
              {[0, 1, 2].map(i => <div key={i} className="ba-card ba-table"><Bar w={90} /><Bar w={90} /><Bar w={90} /></div>)}
            </div>
            <Cursor />
          </>
        ),
      }}
      after={{
        caption: 'Pick it on the map, details open beside it.',
        children: (
          <>
            <div className="ba-row">
              <div className="ba-card ba-map">
                <i className="ba-pin" style={{ left: '20%', top: '30%' }} />
                <i className="ba-pin is-on" style={{ left: '55%', top: '50%' }} />
                <i className="ba-pin" style={{ left: '35%', top: '70%' }} />
              </div>
              <div className="ba-card ba-drawer"><Bar w={70} accent /><Bar w={90} /><Bar w={60} /><Bar w={80} /></div>
            </div>
            <Cursor />
          </>
        ),
      }}
    />
  );
}
