import { Bar, BeforeAfter, Check } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

const FLOWS = ['Review', 'Goals', 'Feedback'];

export function E2eTestsIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: the release goes out, then a bug report comes back from production.
    const [report] = q('.ba-before .ba-flag');
    const before = loop();
    before.set(report, { opacity: 0, scale: 0.5 })
      .to(report, { opacity: 1, scale: 1, duration: 0.3, delay: 0.6, ease: 'back.out(2.5)' })
      .to(report, { scale: 1.15, duration: 0.2, yoyo: true, repeat: 3 })
      .to(report, { opacity: 0, duration: 0.3, delay: 0.6 });

    // AFTER: each flow is checked in CI; the broken one fails there, before release.
    const checks = q('.ba-after .ba-check');
    const [fail] = q('.ba-after .ba-flag');
    const after = loop();
    after.set(checks, { className: 'ba-check' }).set(fail, { opacity: 0, scale: 0.5 });
    checks.forEach(c => after.set(c, { className: 'ba-check is-on' }, '+=0.4'));
    after.to(fail, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' }, '+=0.3')
      .to(fail, { opacity: 0, duration: 0.3, delay: 1.4 });
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'Broken flows reported by users after release.',
        children: <div className="ba-card ba-app"><span>Production</span><span className="ba-flag">!</span></div>,
      }}
      after={{
        caption: 'Cypress runs the critical flows in CI, before release.',
        children: (
          <div className="ba-card ba-ci">
            <span className="ba-tag-mini">CI · CYPRESS</span>
            {FLOWS.map(f => <div key={f} className="ba-line"><Check on /><span>{f}</span></div>)}
            <div className="ba-line"><span className="ba-flag">!</span><Bar w={60} /></div>
          </div>
        ),
      }}
    />
  );
}
