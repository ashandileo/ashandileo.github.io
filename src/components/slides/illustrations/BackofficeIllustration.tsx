import { Bar, Cursor, Scene, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

const ROWS = [70, 55, 80, 60];

export function BackofficeIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // One screen: pick an order, the detail opens, refund it, the row is marked.
    const [stage] = q('.ba-stage');
    const [cur] = q('.ba-cursor');
    const rows = q('.ba-orders .ba-orderrow');
    const [detail] = q('.ba-drawer');
    const [refund] = q('.ba-drawer .ba-button');
    const [chip] = q('.ba-orderrow .ba-chip');
    const r = pointAt(rows[1], stage), f = pointAt(refund, stage);
    const t = loop();
    t.set(cur, { opacity: 0, x: 8, y: stage.clientHeight - 14 }).set(detail, { opacity: 0, x: 10 }).set(chip, { opacity: 0, scale: 0.6 })
      .to(cur, { opacity: 1, duration: 0.2 })
      .to(cur, { x: r.x, y: r.y, duration: 0.5, ease: 'power2.out' })
      .to(rows[1], { backgroundColor: 'rgb(0 0 0 / .05)', duration: 0.15 })
      .to(detail, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' })
      .to(cur, { x: f.x, y: f.y, duration: 0.45 })
      .to(refund, { scale: 0.92, duration: 0.08, yoyo: true, repeat: 1 })
      .to(chip, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' })
      .to(cur, { opacity: 0, duration: 0.3, delay: 1.2 })
      .to(detail, { opacity: 0, x: 10, duration: 0.3 }, '<')
      .to(rows[1], { backgroundColor: 'rgb(0 0 0 / 0)', duration: 0.3 }, '<');
  });

  return (
    <Scene
      figureRef={ref}
      caption="Every outlet's orders in one place: find one, check it, refund it."
      children={(
        <>
          <div className="ba-row ba-dash">
            <div className="ba-card ba-nav">{[0, 1, 2, 3].map(i => <Bar key={i} w={i === 0 ? 90 : 70} accent={i === 0} />)}</div>
            <div className="ba-card ba-orders">
              {ROWS.map((w, i) => (
                <div key={w} className="ba-orderrow"><i className="ba-dot is-on" /><Bar w={w} />{i === 1 && <span className="ba-chip">REFUNDED</span>}</div>
              ))}
            </div>
            <div className="ba-card ba-drawer"><Bar w={80} /><Bar w={60} /><Bar w={70} /><span className="ba-button is-wide">Refund</span></div>
          </div>
          <Cursor />
        </>
      )}
    />
  );
}
