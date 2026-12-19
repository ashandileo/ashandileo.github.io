import { Arrow, BeforeAfter, Bar } from './BeforeAfter';
import { useSceneLoop } from './useSceneLoop';

function Till() {
  return (
    <div className="ba-card ba-till">
      <span className="ba-tag-mini">TILL</span>
      <Bar w={70} /><Bar w={50} />
      <span className="ba-receipt">REFUND</span>
    </div>
  );
}

export function MokaRefundIllustration() {
  const ref = useSceneLoop<HTMLElement>((loop, q) => {
    // BEFORE: a refund prints at the till, but the order list never hears of it.
    const [rB] = q('.ba-before .ba-receipt');
    const [qmark] = q('.ba-before .ba-qmark');
    const before = loop();
    before.set(rB, { opacity: 0, y: -6 }).set(qmark, { opacity: 0, scale: 0.5 })
      .to(rB, { opacity: 1, y: 0, duration: 0.35 })
      .to(qmark, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)', delay: 0.5 })
      .to([rB, qmark], { opacity: 0, duration: 0.3, delay: 1.4 });

    // AFTER: the same refund flows across and flips the order's status.
    const [rA] = q('.ba-after .ba-receipt');
    const [arrow] = q('.ba-after .ba-arrow');
    const [paid] = q('.ba-after .ba-chip.is-paid');
    const [refunded] = q('.ba-after .ba-chip.is-refunded');
    const after = loop();
    after.set(rA, { opacity: 0, y: -6 }).set(refunded, { opacity: 0, scale: 0.6 }).set(paid, { opacity: 1 })
      .to(rA, { opacity: 1, y: 0, duration: 0.35 })
      .to(arrow, { x: 5, duration: 0.18, yoyo: true, repeat: 1, delay: 0.2 })
      .to(paid, { opacity: 0, duration: 0.15 })
      .to(refunded, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' })
      .to([rA, refunded], { opacity: 0, duration: 0.3, delay: 1.4 })
      .to(paid, { opacity: 1, duration: 0.2 });
  });

  const order = (after: boolean) => (
    <div className="ba-card ba-orderlist">
      <Bar w={50} />
      <div className="ba-orderrow">
        <Bar w={60} />
        <span className="ba-chipslot">
          <span className="ba-chip is-paid">PAID</span>
          {after && <span className="ba-chip is-refunded">PARTIAL REFUND</span>}
        </span>
        {!after && <span className="ba-qmark">?</span>}
      </div>
      <Bar w={45} />
    </div>
  );

  return (
    <BeforeAfter
      figureRef={ref}
      before={{ caption: 'A refund at the till stays at the till; Brewly still says paid.', children: <div className="ba-row"><Till />{order(false)}</div> }}
      after={{ caption: 'Till refunds sync back onto the order, full or partial.', children: <div className="ba-row"><Till /><Arrow />{order(true)}</div> }}
    />
  );
}
