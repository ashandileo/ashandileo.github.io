import { useCallback, useRef, useState } from 'react';
import type { Lang } from '../../../lib/i18n';
import { usePortfolioLang } from '../../home/PortfolioContext';
import { AdminApp, type AdminScreen } from './teazzi/AdminScreens';
import { customerScreens, firstOutlet, type CustomerScreen, type Order } from './teazzi/CustomerScreens';
import { useIdle, useTap, type Tap } from './teazzi/useAutoplay';

type Text = Record<Lang, string>;
type Screen = CustomerScreen | AdminScreen;

const groups: { id: 'customer' | 'admin'; label: Text; items: { id: Screen; label: Text; hidden?: true }[] }[] = [
  { id: 'customer', label: { en: 'Customer app', id: 'Aplikasi pelanggan', zh: '顾客应用' }, items: [
    { id: 'login', label: { en: 'WhatsApp login', id: 'Login WhatsApp', zh: 'WhatsApp 登录' }, hidden: true },
    { id: 'outlet', label: { en: 'Pick an outlet', id: 'Pilih outlet', zh: '选择门店' }, hidden: true },
    { id: 'menu', label: { en: 'Menu', id: 'Menu', zh: '菜单' } },
    { id: 'payment', label: { en: 'QR payment', id: 'Bayar QR', zh: '扫码支付' } },
    { id: 'tracking', label: { en: 'Order tracking', id: 'Lacak pesanan', zh: '订单跟踪' } },
    { id: 'profile', label: { en: 'Profile & stamps', id: 'Profil & stempel', zh: '个人与集章' } },
  ] },
  { id: 'admin', label: { en: 'Back office', id: 'Back office', zh: '后台' }, items: [
    { id: 'orders', label: { en: 'Orders', id: 'Pesanan', zh: '订单' } },
    { id: 'customers', label: { en: 'Customers', id: 'Pelanggan', zh: '顾客' }, hidden: true },
    { id: 'outlets', label: { en: 'Outlets', id: 'Outlet', zh: '门店' }, hidden: true },
    { id: 'banners', label: { en: 'Banners', id: 'Banner', zh: '横幅' }, hidden: true },
    { id: 'vouchers', label: { en: 'Vouchers', id: 'Voucher', zh: '优惠券' } },
    { id: 'loyalty', label: { en: 'Loyalty tiers', id: 'Tier loyalty', zh: '会员等级' } },
  ] },
];
const isCustomer = (screen: Screen): screen is CustomerScreen => screen in customerScreens;

/** Every screen, for its label; the menu and the autoplay tour only use the ones not hidden.
    Hidden screens stay reachable from inside the apps (login and outlet lead into the menu). */
const screens = groups.flatMap(g => g.items);
const features = screens.filter(i => !i.hidden);

/** What autoplay taps on each screen. A screen that does not lead on by itself is followed by the next menu item. */
const tours: Record<Screen, Tap[]> = {
  login: [{ target: '.tz-login-form .tz-primary', after: 1150 }],
  outlet: [{ target: '.tz-outlet:nth-of-type(2)', after: 1150 }],
  menu: [
    { target: '.tz-items .tz-item:nth-of-type(1) > button', after: 1050 },
    { target: '.tz-options button:nth-of-type(2)', after: 800 },
    { target: '.tz-sheet .tz-primary', after: 650 },
    { target: '.tz-rail button:nth-of-type(3)', after: 850 },
    { target: '.tz-items .tz-item:nth-of-type(1) > button', after: 800 },
    { target: '.tz-sheet .tz-primary', after: 800 },
    { target: '.tz-cartbar button', after: 900 },
  ],
  payment: [{ target: '.tz-success .tz-primary', after: 3300 }],
  tracking: [],
  profile: [{ target: '.tz-stats button', after: 1050 }, { target: '.tz-stamps .tz-x', after: 1550 }],
  orders: [],
  customers: [],
  outlets: [{ target: 'tbody tr:nth-of-type(1) td:nth-of-type(6) button', after: 1050 }, { target: '.ta-confirm .ta-primary', after: 900 }],
  banners: [{ target: 'tbody tr:nth-of-type(4) .ta-switch', after: 1050 }, { target: '.ta-confirm .ta-primary', after: 900 }],
  vouchers: [{ target: 'tbody tr:nth-of-type(5) .ta-switch', after: 1050 }, { target: '.ta-confirm .ta-primary', after: 900 }],
  loyalty: [{ target: 'tbody tr:nth-of-type(2) .ta-tier-open', after: 1050 }, { target: '.ta-preview button', after: 1300 }],
};
/** Login checks its code and tracking runs through its steps before the tour moves on. */
const linger: Partial<Record<Screen, number>> = { login: 4500, tracking: 4000, orders: 1800, customers: 1800 };

/**
 * The two Teazzi apps in one frame: a phone for the customer app that turns into a browser
 * window for the back office. The screens are small working demos and lead into each other.
 * While nobody is using it, the demo plays itself.
 */
export function TeazziDemo() {
  const lang = usePortfolioLang();
  const [screen, setScreen] = useState<Screen>('menu');
  const [order, setOrder] = useState<Order>({ outlet: firstOutlet, cart: {} });
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const go = useCallback((next: Screen) => { setScreen(next); setStep(0); }, []);
  const auto = useIdle(root);
  const next = features[(features.findIndex(i => i.id === screen) + 1) % features.length].id; // a hidden screen gives -1, so the tour returns to the first item
  const tap = tours[screen][step] ?? { target: `[data-feature="${next}"]`, after: linger[screen] ?? 1200 };
  const dot = useTap(root, auto ? tap : null, `${screen}:${step}`, () => {
    if (step < tours[screen].length) setStep(step + 1);
    else if (next === features[0].id) setOrder({ outlet: firstOutlet, cart: {} }); // a new round starts clean
  });
  const label = screens.find(i => i.id === screen)!.label[lang];
  const Customer = isCustomer(screen) ? customerScreens[screen] : null;
  return (
    <div className="tz-demo" ref={root} data-auto={auto ? '' : undefined}>
      <div className="tz-layout">
        <div className="tz-features">
          {groups.map(g => (
            <div key={g.id} role="group" aria-label={g.label[lang]}>
              <span className="tz-group" aria-hidden="true">{g.label[lang]}</span>
              {g.items.filter(i => !i.hidden).map(i => <button key={i.id} type="button" data-feature={i.id} aria-pressed={i.id === screen} onClick={() => go(i.id)}>{i.label[lang]}</button>)}
            </div>
          ))}
        </div>
        <div className="tz-stage">
          <div className="tz-frame" data-device={Customer ? 'phone' : 'browser'} role="group" aria-label={`${label} demo`}>
            <div className="tz-viewport">
              {Customer
                ? <div className="tz-status" aria-hidden="true"><span>9:41</span><i /><em /></div>
                : <div className="tz-chrome" aria-hidden="true"><i /><i /><i /><span>Teazzi back office</span></div>}
              <div className="tz-screen" key={Customer ? screen : 'admin'} data-screen={screen}>
                {Customer ? <Customer go={go} order={order} setOrder={setOrder} auto={auto} /> : <AdminApp screen={screen as AdminScreen} go={go} />}
              </div>
            </div>
          </div>
        </div>
      </div>
      <span className="tz-tap" ref={dot} aria-hidden="true" />
    </div>
  );
}
