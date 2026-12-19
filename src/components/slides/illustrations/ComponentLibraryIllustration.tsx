import { Bar, BeforeAfter } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

const SCREENS = [0, 1, 2];

export function ComponentLibraryIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: each screen's button drifts to its own size and shape.
    const odd = q('.ba-before .ba-screen .ba-button');
    const before = loop();
    before.to(odd, { scaleX: (i: number) => [1.25, 0.75, 1.1][i], borderRadius: (i: number) => ['0rem', '1rem', '.15rem'][i], duration: 0.5, stagger: 0.25 })
      .to(odd, { scaleX: 1, borderRadius: '.35rem', duration: 0.5, delay: 1 });

    // AFTER: the button leaves the library and lands on every screen the same.
    const [src] = q('.ba-after .ba-library .ba-button');
    const same = q('.ba-after .ba-screen .ba-button');
    const after = loop();
    after.set(same, { opacity: 0, y: -6 })
      .to(src, { scale: 1.1, duration: 0.15, yoyo: true, repeat: 1 })
      .to(same, { opacity: 1, y: 0, duration: 0.3, stagger: 0.2, ease: 'back.out(2)' })
      .to(same, { opacity: 0, duration: 0.3, delay: 1.4 });
  });

  const screens = SCREENS.map(i => (
    <div key={i} className="ba-card ba-screen"><Bar w={70} /><Bar w={50} /><span className="ba-button" /></div>
  ));

  return (
    <BeforeAfter
      figureRef={ref}
      before={{ caption: 'The same button rebuilt, a little different, on each screen.', children: <div className="ba-row">{screens}</div> }}
      after={{
        caption: 'One documented component in Storybook, used everywhere.',
        children: (
          <div className="ba-row">
            <div className="ba-card ba-library"><span className="ba-tag-mini">STORYBOOK</span><span className="ba-button" /><i className="ba-field" /></div>
            <div className="ba-apps">{screens}</div>
          </div>
        ),
      }}
    />
  );
}
