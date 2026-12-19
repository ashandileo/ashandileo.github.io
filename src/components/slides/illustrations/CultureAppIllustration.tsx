import { Bar, Scene } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function CultureAppIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // One change in the shared codebase lands on both phones at once.
    const [code] = q('.ba-code .ba-bar.is-accent');
    const cards = q('.ba-phone .ba-bar.is-accent');
    const t = loop();
    t.set(code, { width: '0%' }).set(cards, { width: '0%' })
      .to(code, { width: '70%', duration: 0.6, ease: 'steps(7)' })
      .to(cards, { width: '80%', duration: 0.4 }, '+=0.2')
      .to([code, ...cards], { opacity: 0.3, duration: 0.3, delay: 1.4 })
      .set([code, ...cards], { opacity: 1 });
  });

  const phone = (os: string) => (
    <div className="ba-card ba-phone"><span className="ba-tag-mini">{os}</span><Bar w={60} /><Bar w={80} accent /><Bar w={45} /></div>
  );

  return (
    <Scene
      figureRef={ref}
      caption="One React Native codebase, one design system, iOS and Android."
      children={(
        <div className="ba-row">
          <div className="ba-card ba-code"><span className="ba-tag-mini">REACT NATIVE</span><Bar w={50} /><Bar w={70} accent /><Bar w={40} /></div>
          {phone('iOS')}
          {phone('ANDROID')}
        </div>
      )}
    />
  );
}
