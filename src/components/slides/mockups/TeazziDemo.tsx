import { useCallback, useState } from 'react';
import type { Lang } from '../../../lib/i18n';
import { usePortfolioLang } from '../../home/PortfolioContext';
import { AdminApp, type AdminScreen } from './teazzi/AdminScreens';
import { customerScreens, firstOutlet, type CustomerScreen, type Order } from './teazzi/CustomerScreens';

type Text = Record<Lang, string>;
type Screen = CustomerScreen | AdminScreen;

const groups: { id: 'customer' | 'admin'; label: Text; items: { id: Screen; label: Text }[] }[] = [
  { id: 'customer', label: { en: 'Customer app', id: 'Aplikasi pelanggan', zh: '顾客应用' }, items: [
    { id: 'login', label: { en: 'WhatsApp login', id: 'Login WhatsApp', zh: 'WhatsApp 登录' } },
    { id: 'outlet', label: { en: 'Pick an outlet', id: 'Pilih outlet', zh: '选择门店' } },
    { id: 'menu', label: { en: 'Menu', id: 'Menu', zh: '菜单' } },
    { id: 'payment', label: { en: 'QR payment', id: 'Bayar QR', zh: '扫码支付' } },
    { id: 'tracking', label: { en: 'Order tracking', id: 'Lacak pesanan', zh: '订单跟踪' } },
    { id: 'profile', label: { en: 'Profile & stamps', id: 'Profil & stempel', zh: '个人与集章' } },
  ] },
  { id: 'admin', label: { en: 'Back office', id: 'Back office', zh: '后台' }, items: [
    { id: 'orders', label: { en: 'Orders', id: 'Pesanan', zh: '订单' } },
    { id: 'customers', label: { en: 'Customers', id: 'Pelanggan', zh: '顾客' } },
    { id: 'outlets', label: { en: 'Outlets', id: 'Outlet', zh: '门店' } },
    { id: 'banners', label: { en: 'Banners', id: 'Banner', zh: '横幅' } },
    { id: 'vouchers', label: { en: 'Vouchers', id: 'Voucher', zh: '优惠券' } },
    { id: 'loyalty', label: { en: 'Loyalty tiers', id: 'Tier loyalty', zh: '会员等级' } },
  ] },
];
const isCustomer = (screen: Screen): screen is CustomerScreen => screen in customerScreens;

/**
 * The two Teazzi apps in one frame: a phone for the customer app that turns into a browser
 * window for the back office. The screens are small working demos and lead into each other.
 */
export function TeazziDemo() {
  const lang = usePortfolioLang();
  const [screen, setScreen] = useState<Screen>('menu');
  const [order, setOrder] = useState<Order>({ outlet: firstOutlet, cart: {} });
  const go = useCallback((next: Screen) => setScreen(next), []);
  const label = groups.flatMap(g => g.items).find(i => i.id === screen)!.label[lang];
  const Customer = isCustomer(screen) ? customerScreens[screen] : null;
  return (
    <div className="tz-demo">
      <div className="tz-layout">
        <div className="tz-features">
          {groups.map(g => (
            <div key={g.id} role="group" aria-label={g.label[lang]}>
              <span className="tz-group" aria-hidden="true">{g.label[lang]}</span>
              {g.items.map(i => <button key={i.id} type="button" data-feature={i.id} aria-pressed={i.id === screen} onClick={() => go(i.id)}>{i.label[lang]}</button>)}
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
                {Customer ? <Customer go={go} order={order} setOrder={setOrder} /> : <AdminApp screen={screen as AdminScreen} go={go} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
