import type { CSSProperties } from 'react';
import { PhoneFrame } from './PhoneFrame';

const messages = [
  { me: true, text: 'Hi! Is the linen shirt in M?' },
  { me: false, text: 'Yes, 4 left in M. Sand or olive?' },
  { me: true, text: 'Olive please' },
  { me: false, text: 'Added to your cart. Pay with QRIS?' },
];

export function ShopbotMockup() {
  return (
    <div className="mockup mockup-shopbot" aria-hidden="true">
      <PhoneFrame>
        <div className="sb-head"><span className="sb-avatar">S</span><span><b>Shopbot</b><small>online</small></span></div>
        <div className="sb-chat">
          {messages.map((m, i) => <p key={i} className={m.me ? 'sb-msg sb-me' : 'sb-msg'} style={{ "--i": i } as CSSProperties}>{m.text}</p>)}
        </div>
        <div className="sb-input"><span>Message</span><span className="sb-send" /></div>
      </PhoneFrame>
    </div>
  );
}
