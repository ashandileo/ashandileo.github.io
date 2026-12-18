import { BeforeAfter, Bar, Cursor, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function SsoIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: typing a password, rejected, try again.
    const [formB] = q('.ba-before .ba-form');
    const fieldsB = q('.ba-before .ba-field');
    const before = loop();
    fieldsB.forEach(f => before.fromTo(f, { backgroundSize: '0% 100%' }, { backgroundSize: '60% 100%', duration: 0.8, ease: 'steps(6)' }));
    before.to(fieldsB[1], { boxShadow: 'inset 0 0 0 1.5px #DC2626', duration: 0.1 })
      .to(formB, { x: -5, duration: 0.06, yoyo: true, repeat: 5 }, '<')
      .to(fieldsB, { backgroundSize: '0% 100%', duration: 0.2, delay: 0.5 })
      .to(fieldsB[1], { boxShadow: 'inset 0 0 0 1px #D1D5DB', duration: 0.2 }, '<');

    // AFTER: one click on the work-account button, a shield confirms.
    const [stage] = q('.ba-after .ba-stage');
    const [cur] = q('.ba-after .ba-cursor');
    const [btn] = q('.ba-after .ba-button');
    const [shield] = q('.ba-shield');
    const b = pointAt(btn, stage);
    const after = loop();
    after.set(cur, { x: 6, y: stage.clientHeight - 14, opacity: 0 }).set(shield, { scale: 0.6, opacity: 0.3 })
      .to(cur, { opacity: 1, duration: 0.2 })
      .to(cur, { x: b.x, y: b.y, duration: 0.5, ease: 'power2.out' })
      .to(btn, { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1 })
      .to(shield, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.5)' })
      .to(cur, { opacity: 0, duration: 0.3, delay: 1.4 });
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'One more password for every user.',
        children: (
          <div className="ba-card ba-form"><Bar w={40} /><i className="ba-field" /><Bar w={40} /><i className="ba-field" /><span className="ba-button is-muted" /></div>
        ),
      }}
      after={{
        caption: 'Sign in with the work account IT controls.',
        children: (
          <>
          <div className="ba-card ba-form">
            <span className="ba-shield">⚿</span>
            <span className="ba-button is-wide">Sign in with work account</span>
          </div>
          <Cursor />
          </>
        ),
      }}
    />
  );
}
