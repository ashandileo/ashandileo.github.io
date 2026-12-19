import { Bar, Scene } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function LiveOrdersIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // New orders slide in on their own, statuses move, and the outlet flips to busy.
    const [fresh] = q('.ba-orderrow.is-new');
    const [pulse] = q('.ba-live .ba-dot');
    const chips = q('.ba-orders .ba-chip');
    const [knob] = q('.ba-switch i');
    const [busy] = q('.ba-busy');
    const t = loop();
    t.set(fresh, { opacity: 0, height: 0, y: -6 }).set(knob, { x: 0 }).set(busy, { opacity: 0 }).set(chips, { opacity: 0.35 })
      .to(pulse, { scale: 1.6, opacity: 0.4, duration: 0.4, yoyo: true, repeat: 1 })
      .to(fresh, { opacity: 1, height: 'auto', y: 0, duration: 0.4, ease: 'power2.out' })
      .to(chips, { opacity: 1, duration: 0.25, stagger: 0.35 })
      .to(knob, { x: 14, duration: 0.25, delay: 0.4 })
      .to(busy, { opacity: 1, duration: 0.25 })
      .to([fresh, busy], { opacity: 0, duration: 0.3, delay: 1.4 })
      .to(knob, { x: 0, duration: 0.25 }, '<');
  });

  return (
    <Scene
      figureRef={ref}
      caption="New and changed orders arrive by themselves; an outlet can be marked busy."
      children={(
        <div className="ba-card ba-orders ba-live-list">
          <div className="ba-live"><i className="ba-dot is-on" /><span>LIVE</span><span className="ba-switch"><i /></span><span className="ba-busy">BUSY</span></div>
          <div className="ba-orderrow is-new"><i className="ba-dot is-on" /><Bar w={65} /><span className="ba-chip">NEW</span></div>
          {[55, 75].map((w, i) => <div key={w} className="ba-orderrow"><i className="ba-dot is-on" /><Bar w={w} /><span className="ba-chip">{i ? 'READY' : 'PREPARING'}</span></div>)}
        </div>
      )}
    />
  );
}
