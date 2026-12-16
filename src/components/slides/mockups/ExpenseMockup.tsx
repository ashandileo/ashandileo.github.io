import type { CSSProperties } from 'react';
import { PhoneFrame } from './PhoneFrame';

const bars = [42, 68, 35, 80, 56, 92, 61];

export function ExpenseMockup() {
  return (
    <div className="mockup mockup-expense" aria-hidden="true">
      <PhoneFrame>
        <div className="m-appbar"><b>This week</b><span className="m-pill">IDR</span></div>
        <div className="ex-total"><small>Spent</small><b>Rp 4,2 jt</b><span>−12% vs last week</span></div>
        <div className="ex-chart">
          {bars.map((h, i) => <span key={i} style={{ '--h': `${h}%`, '--i': i } as CSSProperties} className={i === 5 ? 'is-peak' : undefined} />)}
        </div>
        <div className="ex-days">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
        <ul className="ex-legend"><li><i />Food<b>38%</b></li><li><i />Transport<b>24%</b></li></ul>
      </PhoneFrame>
    </div>
  );
}
