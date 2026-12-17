import { useEffect, useState, type ReactNode } from 'react';
import { Glyph } from './Glyph';

/* Redrawn screens of the Teazzi customer app (phone). Outlets, people and drinks are invented. */

export type CustomerScreen = 'login' | 'outlet' | 'menu' | 'payment' | 'tracking' | 'profile';
/** What the visitor picked so far; it carries over from one screen to the next. */
export type Order = { outlet: string; cart: Record<string, number> };
/** `auto`: the demo is playing itself, so its updates should not be announced. */
export type CustomerProps = { go: (screen: CustomerScreen) => void; order: Order; setOrder: (order: Order) => void; auto: boolean };

const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;

const drinks = [
  { name: 'Oolong Milk Tea', note: 'Oolong, fresh milk', price: 28000, kind: 'Milk Tea', tone: '#B98A5E' },
  { name: 'Brown Sugar Milk', note: 'Brown sugar syrup', price: 30000, kind: 'Milk Tea', tone: '#8A5A34' },
  { name: 'Taro Milk Tea', note: 'Taro, fresh milk', price: 29000, kind: 'Milk Tea', tone: '#A58CC0' },
  { name: 'Roasted Milk Tea', note: 'Dark roast, less sweet', price: 27000, kind: 'Milk Tea', tone: '#6E4A33' },
  { name: 'Jasmine Green Tea', note: 'Light and floral', price: 22000, kind: 'Pure Tea', tone: '#A9B36A' },
  { name: 'Osmanthus Tea', note: 'Golden oolong, osmanthus', price: 25000, kind: 'Pure Tea', tone: '#D8A94A' },
  { name: 'Roasted Oolong', note: 'Warm and nutty', price: 23000, kind: 'Pure Tea', tone: '#9A6A3C' },
  { name: 'Mango Green Tea', note: 'Mango, green tea', price: 29000, kind: 'Fruit Tea', tone: '#E9A23B' },
  { name: 'Lychee Black Tea', note: 'Lychee, black tea', price: 29000, kind: 'Fruit Tea', tone: '#C4624A' },
  { name: 'Peach Oolong', note: 'White peach, oolong', price: 29000, kind: 'Fruit Tea', tone: '#EBA98F' },
];
const kinds = ['Milk Tea', 'Pure Tea', 'Fruit Tea'];
const cartCount = (cart: Order['cart']) => Object.values(cart).reduce((a, b) => a + b, 0);
const cartLines = (cart: Order['cart']) => drinks.filter(d => cart[d.name]).map(d => ({ ...d, qty: cart[d.name] }));
/** Opened straight from the menu, payment and tracking still need something to show. */
const linesOrSample = (cart: Order['cart']) => (cartCount(cart) ? cartLines(cart) : [{ ...drinks[0], qty: 1 }, { ...drinks.find(d => d.name === 'Jasmine Green Tea')!, qty: 1 }]);

const Cup = ({ tone }: { tone: string }) => (
  <svg className="tz-cup" viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" rx="6" fill="#EFE7DB" />
    <path d="M12 13h16l-2 19a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" fill={tone} /><path d="M12 13h16l-.5 5h-15z" fill="#fff" opacity=".55" />
    <rect x="10.500" y="10" width="19" height="3.500" rx="1.700" fill="#42403F" /><path d="M21 10l2-6" stroke="#42403F" strokeWidth="1.600" strokeLinecap="round" />
  </svg>
);

const Header = ({ title, onBack, center, children }: { title: string; onBack?: () => void; center?: boolean; children?: ReactNode }) => (
  <div className={`tz-head${center ? ' tz-head--center' : ''}`}>
    <div className="tz-head-row">
      {onBack && <button type="button" aria-label="Back" onClick={onBack}><Glyph name="back" /></button>}
      <b>{title}</b>
    </div>
    {children}
  </div>
);

const BottomNav = ({ current, go }: { current: 'menu' | 'profile'; go: CustomerProps['go'] }) => (
  <div className="tz-nav">
    <span><Glyph name="home" />Home</span>
    <button type="button" aria-current={current === 'menu' ? 'page' : undefined} onClick={() => go('menu')}><Glyph name="cup" />Menu</button>
    <button type="button" onClick={() => go('tracking')}><Glyph name="doc" />Order</button>
    <button type="button" aria-current={current === 'profile' ? 'page' : undefined} onClick={() => go('profile')}><Glyph name="user" />Profile</button>
  </div>
);

const CODE = '482915';
function Login({ go }: CustomerProps) {
  const [digits, setDigits] = useState(-1); // -1: phone number step; 0-6: code digits filled in
  useEffect(() => {
    if (digits < 0) return;
    const done = digits === CODE.length;
    const timer = window.setTimeout(() => (done ? go('outlet') : setDigits(digits + 1)), done ? 600 : digits === 0 ? 900 : 220);
    return () => window.clearTimeout(timer);
  }, [digits, go]);
  if (digits < 0) return (
    <div className="tz-login">
      <span className="tz-logo">teazzi</span>
      <div className="tz-login-form">
        <b>LOGIN</b>
        <span className="tz-phone-field"><i>+62</i>812 3456 7890</span>
        <button type="button" className="tz-primary" onClick={() => setDigits(0)}>Continue</button>
      </div>
    </div>
  );
  return (
    <div className="tz-login">
      <span className="tz-logo">teazzi</span>
      <div className="tz-otp">
        <b>OTP VERIFICATION</b>
        <small>We just sent a WhatsApp message<br />to *******7890</small>
        <span className="tz-digits">{CODE.split('').map((d, i) => <i key={i}>{i < digits ? d : ''}</i>)}</span>
        <small>Verify before <em>00:01:58</em></small>
      </div>
    </div>
  );
}

const outlets = [
  { name: 'Teazzi Garden Mall', address: 'Jl. Taman Raya No. 8, Ground Floor', away: '1.25 km away', near: true },
  { name: 'Teazzi Harbour Walk', address: 'Jl. Pelabuhan No. 21', away: '3.40 km away' },
  { name: 'Teazzi Station Hub', address: 'Jl. Stasiun No. 3, Level 1', away: '5.10 km away', closed: true },
];
export const firstOutlet = outlets[0].name;
function Outlet({ go, order, setOrder }: CustomerProps) {
  return (
    <>
      <Header title="SELECT TEAZZI OUTLET" onBack={() => go('login')} />
      <div className="tz-body">
        <span className="tz-search"><Glyph name="search" />Search outlet name or address</span>
        <span className="tz-notice">Products and stock will follow the outlet you choose</span>
        {outlets.map(o => (
          <button key={o.name} type="button" className="tz-outlet" disabled={o.closed} aria-pressed={o.name === order.outlet}
            onClick={() => { setOrder({ ...order, outlet: o.name }); go('menu'); }}>
            <span className="tz-outlet-name">{o.name}{o.name === order.outlet && <i className="tz-tick"><Glyph name="check" /></i>}</span>
            <small>{o.address}</small>
            <span className="tz-outlet-foot"><span><Glyph name="pin" />{o.away}{o.near && <i className="tz-bronze">Nearest</i>}</span>{o.closed ? <i className="tz-grey">Closed</i> : <span>Open 10:00 - 22:00</span>}</span>
          </button>
        ))}
      </div>
    </>
  );
}

const sugars = ['Normal', 'Less', 'No sugar'];
function Menu({ go, order, setOrder }: CustomerProps) {
  const [kind, setKind] = useState(kinds[0]);
  const [picked, setPicked] = useState<(typeof drinks)[number] | null>(null);
  const [sugar, setSugar] = useState(sugars[0]);
  const count = cartCount(order.cart);
  const add = () => {
    if (!picked) return;
    setOrder({ ...order, cart: { ...order.cart, [picked.name]: (order.cart[picked.name] ?? 0) + 1 } });
    setPicked(null);
  };
  return (
    <>
      <Header title="BROWSE MENU">
        <button type="button" className="tz-outlet-pill" onClick={() => go('outlet')}><Glyph name="store" /><span>{order.outlet}</span><Glyph name="down" /></button>
      </Header>
      <div className="tz-menu-body">
        <div className="tz-rail" role="group" aria-label="Categories">
          {kinds.map(k => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}
        </div>
        <div className="tz-items">
          <b>{kind.toUpperCase()}</b>
          {drinks.filter(d => d.kind === kind).map(d => (
            <div key={d.name} className="tz-item">
              <Cup tone={d.tone} />
              <span><span>{d.name}</span><small>{d.note}</small><span>{rupiah(d.price)}</span></span>
              <button type="button" className={order.cart[d.name] ? 'tz-qty' : 'tz-plus'} aria-label={`Add ${d.name}`} onClick={() => { setSugar(sugars[0]); setPicked(d); }}>
                {order.cart[d.name] ? `${order.cart[d.name]} ITEM` : '+'}
              </button>
            </div>
          ))}
        </div>
      </div>
      {count > 0 && !picked && (
        <div className="tz-cartbar">
          <span><b>+{count} stamps</b> from this purchase</span>
          <button type="button" aria-label={`Open order, ${count} items`} onClick={() => go('payment')}><Glyph name="bag" /><i>{count}</i></button>
        </div>
      )}
      <BottomNav current="menu" go={go} />
      {picked && (
        <div className="tz-sheet-wrap">
          <div className="tz-sheet">
            <div className="tz-item"><Cup tone={picked.tone} /><span><span>{picked.name}</span><small>{picked.note}</small><span>{rupiah(picked.price)}</span></span><button type="button" className="tz-x" aria-label="Close" onClick={() => setPicked(null)}>×</button></div>
            <small className="tz-label">SUGAR LEVEL</small>
            <div className="tz-options" role="group" aria-label="Sugar level">{sugars.map(s => <button key={s} type="button" aria-pressed={s === sugar} onClick={() => setSugar(s)}>{s}</button>)}</div>
            <button type="button" className="tz-primary" onClick={add}>Add to order</button>
          </div>
        </div>
      )}
    </>
  );
}

/** A made-up QR pattern: three finder squares and scattered modules. It encodes nothing. */
const qr = (() => {
  let d = '';
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    const finder = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
    if (!finder && (x * 7 + y * 13 + x * y * 3 + ((x ^ y) & 5)) % 5 < 2) d += `M${x} ${y}h1v1h-1z`;
  }
  for (const [x, y] of [[0, 0], [18, 0], [0, 18]]) d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return d;
})();
function Payment({ go, order, auto }: CustomerProps) {
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    // The real screen updates by itself once the payment arrives; here it arrives after a moment.
    const timer = window.setTimeout(() => setPaid(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);
  const total = linesOrSample(order.cart).reduce((sum, l) => sum + l.price * l.qty, 0);
  return (
    <>
      <Header title="QR PAYMENT" center onBack={() => go('menu')} />
      <div className="tz-body tz-pay">
        <small>Complete the payment before <em>00:04:32</em></small>
        <svg viewBox="-1 -1 27 27" className="tz-qr" aria-hidden="true"><path d={qr} fillRule="evenodd" /></svg>
        <span className="tz-total">QRIS<b>{rupiah(total)}</b></span>
        <button type="button" className="tz-primary" onClick={() => go('tracking')}>Check Order Status</button>
      </div>
      {paid && (
        <div className="tz-sheet-wrap">
          <div className="tz-sheet tz-success" role={auto ? undefined : 'status'}>
            <i><Glyph name="check" /></i><b>Payment successful!</b><small>Your order has been received</small>
            <button type="button" className="tz-primary" onClick={() => go('tracking')}>Check Order Status</button>
          </div>
        </div>
      )}
    </>
  );
}

const steps = [
  { name: 'Awaiting Confirmation', icon: 'store', time: '14:05', message: "Hang tight! We're confirming your order" },
  { name: 'Preparing', icon: 'cup', time: '14:06', message: "We'll let you know on WhatsApp when your order is ready." },
  { name: 'Completed', icon: 'check', time: '14:13', message: 'Your order is ready for pick up!' },
] as const;
function Tracking({ go, order, setOrder, auto }: CustomerProps) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step === steps.length - 1) return;
    const timer = window.setTimeout(() => setStep(step + 1), 1500);
    return () => window.clearTimeout(timer);
  }, [step]);
  const lines = linesOrSample(order.cart);
  return (
    <>
      <Header title="ORDER DETAIL" center onBack={() => go('menu')} />
      <div className="tz-dome">
        <small>Order</small><b>#WA26121700012</b>
        <ol className="tz-steps">
          {steps.map((s, i) => <li key={s.name} data-done={i <= step ? '' : undefined}><i><Glyph name={s.icon} /></i><span>{s.name}</span><em>{i <= step ? s.time : ''}</em></li>)}
        </ol>
      </div>
      <div className="tz-message" role={auto ? undefined : 'status'}>{steps[step].message}</div>
      <div className="tz-body tz-detail">
        <span className="tz-row"><small>PICK UP LOCATION</small>{order.outlet}</span>
        {lines.map(l => <span key={l.name} className="tz-item"><Cup tone={l.tone} /><span><span>{l.name}</span><small>{l.qty}x</small></span><span>{rupiah(l.price * l.qty)}</span></span>)}
        <span className="tz-row tz-row--total"><small>TOTAL</small>{rupiah(lines.reduce((sum, l) => sum + l.price * l.qty, 0))}</span>
        <button type="button" className="tz-primary" onClick={() => { setOrder({ ...order, cart: {} }); go('menu'); }}>Make New Order</button>
      </div>
    </>
  );
}

const STAMPS = 7;
const stampRows = [3, 2, 3, 2];
function Profile({ go }: CustomerProps) {
  const [stamps, setStamps] = useState(false);
  let n = 0;
  return (
    <>
      <Header title="PROFILE" />
      <div className="tz-body tz-profile">
        <div className="tz-tier">
          <svg viewBox="0 0 120 60" aria-hidden="true"><path d="M120 8C96 10 84 22 62 50M98 14c-2-8 4-12 8-12M84 26c-8-2-14 2-16 6M74 37c6 4 12 4 16 0" /><circle cx="104" cy="5" r="4" /><circle cx="69" cy="30" r="4" /><circle cx="91" cy="36" r="4" /><circle cx="84" cy="14" r="3" /></svg>
          <span>Hi, Dinda!</span><b>Addict</b><i className="tz-progress" /><small>57/41-80 cups</small>
        </div>
        <div className="tz-stats">
          <span><b>132</b>lifetime cups</span><span><b>57</b>this year</span>
          <button type="button" onClick={() => setStamps(true)}><b>{10 - STAMPS}</b>to next reward</button>
        </div>
        <ul className="tz-links">{([['edit', 'Edit Profile'], ['ticket', 'Voucher'], ['chat', 'Contact Us']] as const).map(([icon, label]) => <li key={label}><Glyph name={icon} />{label}<Glyph name="next" /></li>)}</ul>
      </div>
      <BottomNav current="profile" go={go} />
      {stamps && (
        <div className="tz-sheet-wrap tz-sheet-wrap--center">
          <div className="tz-stamps">
            <button type="button" className="tz-x" aria-label="Close" onClick={() => setStamps(false)}>×</button>
            <b>{10 - STAMPS}</b><small>TEAZZI CUPS TO NEXT REWARD</small>
            <div>{stampRows.map((len, r) => <span key={r}>{Array.from({ length: len }, () => { const i = n++; return <i key={i} data-done={i < STAMPS ? '' : undefined}><Glyph name="leaf" /></i>; })}</span>)}</div>
          </div>
        </div>
      )}
    </>
  );
}

export const customerScreens: Record<CustomerScreen, (props: CustomerProps) => ReactNode> = {
  login: Login, outlet: Outlet, menu: Menu, payment: Payment, tracking: Tracking, profile: Profile,
};
