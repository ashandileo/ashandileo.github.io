import { Bar, Cursor, Scene, pointAt } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

const COLUMNS = ['TO DO', 'DOING', 'DONE'];

export function TaskBoardIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // A card is picked up from TO DO and dropped into DOING.
    const [stage] = q('.ba-stage');
    const [card] = q('.ba-kcard.is-moving');
    const [slot] = q('.ba-kslot');
    const [cursor] = q('.ba-cursor');
    if (!stage || !card || !slot || !cursor) return;
    const from = pointAt(card, stage), to = pointAt(slot, stage);
    const dx = to.x - from.x, dy = to.y - from.y;
    const t = loop();
    t.set(card, { x: 0, y: 0, rotate: 0, boxShadow: 'none' })
      .set(cursor, { x: from.x, y: from.y + 20, opacity: 0 })
      .to(cursor, { y: from.y, opacity: 1, duration: 0.4 })
      .to(card, { rotate: -4, scale: 1.05, boxShadow: '0 6px 14px rgba(0,0,0,.15)', duration: 0.15 })
      .to([card, cursor], { x: (i: number) => (i ? to.x : dx), y: (i: number) => (i ? to.y : dy), duration: 0.8 })
      .to(card, { rotate: 0, scale: 1, boxShadow: 'none', duration: 0.15 })
      .to(cursor, { opacity: 0, duration: 0.3, delay: 0.3 })
      .to(card, { opacity: 0, duration: 0.3, delay: 0.8 })
      .set(card, { x: 0, y: 0, opacity: 1 });
  });

  return (
    <Scene
      figureRef={ref}
      caption="A new task board: drag a card to move work forward."
      children={(
        <>
          <div className="ba-board">
            {COLUMNS.map((c, i) => (
              <div key={c} className="ba-card ba-kcol">
                <span className="ba-tag-mini">{c}</span>
                {i === 0 && <><div className="ba-kcard is-moving"><Bar w={80} accent /><Bar w={50} /></div><div className="ba-kcard"><Bar w={60} /><Bar w={40} /></div></>}
                {i === 1 && <><div className="ba-kcard"><Bar w={70} /><Bar w={45} /></div><div className="ba-kslot" /></>}
                {i === 2 && <div className="ba-kcard"><Bar w={55} /><Bar w={35} /></div>}
              </div>
            ))}
          </div>
          <Cursor />
        </>
      )}
    />
  );
}
