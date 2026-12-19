import { BeforeAfter, Check } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

const APPS = ['Angular', 'React', 'React Native'];
const STEPS = ['Given', 'When', 'Then'];

export function SecurityIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: findings flag up on each app.
    const flags = q('.ba-before .ba-flag');
    const before = loop();
    before.set(flags, { opacity: 0, scale: 0.5 })
      .to(flags, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.35, ease: 'back.out(2.5)' })
      .to(flags, { scale: 1.15, duration: 0.2, yoyo: true, repeat: 3 })
      .to(flags, { opacity: 0, duration: 0.3, delay: 0.6 });

    // AFTER: each app is patched, and the scenario's steps tick off to verified.
    const ticks = q('.ba-after .ba-app .ba-check');
    const steps = q('.ba-gherkin .ba-check');
    const [ok] = q('.ba-gherkin .ba-badge');
    const after = loop();
    after.set([...ticks, ...steps], { className: 'ba-check' }).set(ok, { opacity: 0, scale: 0.5 });
    ticks.forEach(c => after.set(c, { className: 'ba-check is-on' }, '+=0.35'));
    steps.forEach(c => after.set(c, { className: 'ba-check is-on' }, '+=0.3'));
    after.to(ok, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' })
      .to(ok, { opacity: 0, duration: 0.3, delay: 1.4 });
  });

  const apps = (after: boolean) => (
    <div className="ba-apps">
      {APPS.map(a => <div key={a} className="ba-card ba-app"><span>{a}</span>{after ? <Check on /> : <span className="ba-flag">!</span>}</div>)}
    </div>
  );

  return (
    <BeforeAfter
      figureRef={ref}
      before={{ caption: 'Open findings across three apps on three stacks.', children: apps(false) }}
      after={{
        caption: 'Each fix fits its codebase, verified by a Gherkin scenario.',
        children: (
          <div className="ba-row">
            {apps(true)}
            <div className="ba-card ba-gherkin">
              {STEPS.map(s => <div key={s} className="ba-line"><Check on /><span>{s}</span></div>)}
              <span className="ba-badge">VERIFIED</span>
            </div>
          </div>
        ),
      }}
    />
  );
}
