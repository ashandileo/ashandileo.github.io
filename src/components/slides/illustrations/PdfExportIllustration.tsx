import { Arrow, Bar, BeforeAfter, Cursor, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

export function PdfExportIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: HR retypes each score into a document, line by line.
    const lines = q('.ba-before .ba-doc .ba-bar');
    const before = loop();
    before.set(lines, { width: '0%' })
      .to(lines, { width: (i: number) => `${[70, 90, 55, 80][i % 4]}%`, duration: 0.7, stagger: 0.6, ease: 'steps(8)' })
      .to(lines, { opacity: 0.3, duration: 0.3, delay: 0.8 })
      .set(lines, { opacity: 1 });

    // AFTER: one click on Export and the formatted PDF appears.
    const [stage] = q('.ba-after .ba-stage');
    const [cur] = q('.ba-after .ba-cursor');
    const [btn] = q('.ba-after .ba-button');
    const [pdf] = q('.ba-after .ba-doc');
    const b = pointAt(btn, stage);
    const after = loop();
    after.set(cur, { opacity: 0, x: 8, y: 8 }).set(pdf, { opacity: 0, y: 8 })
      .to(cur, { opacity: 1, duration: 0.2 })
      .to(cur, { x: b.x, y: b.y, duration: 0.5 })
      .to(btn, { scale: 0.92, duration: 0.08, yoyo: true, repeat: 1 })
      .to(pdf, { opacity: 1, y: 0, duration: 0.35, ease: 'back.out(2)' })
      .to([cur, pdf], { opacity: 0, duration: 0.3, delay: 1.6 });
  });

  return (
    <BeforeAfter
      figureRef={ref}
      before={{
        caption: 'Each review result copied and formatted by hand.',
        children: <div className="ba-card ba-doc"><Bar w={70} /><Bar w={90} /><Bar w={55} /><Bar w={80} /></div>,
      }}
      after={{
        caption: 'One click turns a review into a formatted PDF.',
        children: (
          <>
            <div className="ba-row">
              <div className="ba-card ba-form"><Bar w={60} /><Bar w={80} /><span className="ba-button is-wide">Export PDF</span></div>
              <Arrow />
              <div className="ba-card ba-doc"><span className="ba-badge">PDF</span><Bar w={70} accent /><Bar w={90} /><Bar w={55} /></div>
            </div>
            <Cursor />
          </>
        ),
      }}
    />
  );
}
