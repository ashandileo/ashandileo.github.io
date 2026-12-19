import { Bar, Check, Scene } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function MentoringIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // Test, then onboarding, then pairing: each step lights up in turn.
    const steps = q('.ba-step');
    const checks = q('.ba-step .ba-check');
    const code = q('.ba-pair .ba-bar.is-accent');
    const t = loop();
    t.set(steps, { opacity: 0.35 }).set(checks, { scale: 0 }).set(code, { width: '0%' })
      .to(steps[0], { opacity: 1, duration: 0.3 })
      .to(checks, { scale: 1, duration: 0.2, stagger: 0.2, ease: 'back.out(2)' })
      .to(steps[1], { opacity: 1, duration: 0.3 }, '+=0.2')
      .to(steps[2], { opacity: 1, duration: 0.3 }, '+=0.5')
      .to(code, { width: '75%', duration: 0.8, ease: 'steps(6)' })
      .to(steps, { opacity: 0.35, duration: 0.3, delay: 1.4 });
  });

  return (
    <Scene
      figureRef={ref}
      caption="Interview and test, onboarding, then pairing on real work."
      children={(
        <div className="ba-row">
          <div className="ba-card ba-step"><span className="ba-tag-mini">TEST</span><div className="ba-line"><Check on /><Bar w={70} /></div><div className="ba-line"><Check on /><Bar w={50} /></div></div>
          <div className="ba-card ba-step"><span className="ba-tag-mini">ONBOARD</span><Bar w={80} /><Bar w={60} /><Bar w={40} /></div>
          <div className="ba-card ba-step ba-pair"><span className="ba-tag-mini">PAIR</span><div className="ba-avatars"><i className="ba-dot is-on" /><i className="ba-dot" /></div><Bar w={75} accent /><Bar w={45} /></div>
        </div>
      )}
    />
  );
}
