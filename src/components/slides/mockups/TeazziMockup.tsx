import { PhoneFrame } from './PhoneFrame';

const items = [
  { name: 'Brown sugar milk tea', price: '28.000', tone: '#C78E39' },
  { name: 'Jasmine green tea', price: '22.000', tone: '#79B64C' },
  { name: 'Taro latte', price: '30.000', tone: '#9A7BC4' },
];

export function TeazziMockup() {
  return (
    <div className="mockup mockup-teazzi" aria-hidden="true">
      <PhoneFrame overlay={<div className="tz-pos"><span className="tz-order">Order #A12</span><span className="tz-tag">Moka POS</span></div>}>
        <div className="m-appbar"><b>Teazzi</b><span className="m-pill">Table 07</span></div>
        <div className="m-tabs"><span className="is-on">Milk tea</span><span>Fruit</span><span>Snacks</span></div>
        <ul className="tz-menu">
          {items.map((item, i) => (
            <li key={item.name} className={i === 0 ? 'tz-pick' : undefined}>
              <span className="tz-cup" style={{ background: item.tone }} />
              <span className="tz-name">{item.name}<small>Rp {item.price}</small></span>
              <span className="tz-add">+</span>
            </li>
          ))}
        </ul>
        <div className="tz-cart"><span>1 item</span><b>Rp 28.000</b></div>
      </PhoneFrame>
    </div>
  );
}
