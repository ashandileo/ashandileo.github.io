import { Arrow, Bar, Cursor, Scene, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function VouchersIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // Ops fills a voucher in the back office, saves it, and it shows up at checkout.
    const [stage] = q('.ba-stage');
    const [cur] = q('.ba-cursor');
    const fields = q('.ba-form .ba-field');
    const [save] = q('.ba-form .ba-button');
    const [arrow] = q('.ba-arrow');
    const [ticket] = q('.ba-ticket');
    const [total] = q('.ba-total .ba-bar');
    const s = pointAt(save, stage);
    const t = loop();
    t.set(cur, { opacity: 0, x: 8, y: 8 }).set(fields, { backgroundSize: '0% 100%' }).set(ticket, { opacity: 0, y: 8 }).set(total, { width: '80%' })
      .to(cur, { opacity: 1, duration: 0.2 })
      .to(fields, { backgroundSize: '70% 100%', duration: 0.6, stagger: 0.3, ease: 'steps(6)' })
      .to(cur, { x: s.x, y: s.y, duration: 0.45 }, '<0.3')
      .to(save, { scale: 0.92, duration: 0.08, yoyo: true, repeat: 1 })
      .to(arrow, { x: 5, duration: 0.18, yoyo: true, repeat: 1 })
      .to(ticket, { opacity: 1, y: 0, duration: 0.35, ease: 'back.out(2)' })
      .to(total, { width: '55%', duration: 0.4 })
      .to([cur, ticket], { opacity: 0, duration: 0.3, delay: 1.3 });
  });

  return (
    <Scene
      figureRef={ref}
      caption="A voucher made in the back office is ready at checkout."
      children={(
        <>
          <div className="ba-row">
            <div className="ba-card ba-form ba-voucher-form">
              <Bar w={40} /><i className="ba-field" /><Bar w={30} /><i className="ba-field" />
              <span className="ba-button is-wide">Save voucher</span>
            </div>
            <Arrow />
            <div className="ba-card ba-phone">
              <Bar w={60} /><Bar w={80} />
              <span className="ba-ticket">−20%</span>
              <div className="ba-total"><Bar w={80} accent /></div>
            </div>
          </div>
          <Cursor />
        </>
      )}
    />
  );
}
