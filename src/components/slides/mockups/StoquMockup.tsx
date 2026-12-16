import { PhoneFrame } from './PhoneFrame';

const rows = [
  { name: 'Arabica beans 1kg', sku: 'SKU-0142', count: '58' },
  { name: 'Oat milk 1L', sku: 'SKU-0208', count: null },
  { name: 'Paper cups 12oz', sku: 'SKU-0311', count: '640' },
  { name: 'Cane sugar 500g', sku: 'SKU-0097', count: '31' },
];

export function StoquMockup() {
  return (
    <div className="mockup mockup-stoqu" aria-hidden="true">
      <PhoneFrame>
        <div className="m-appbar"><b>Stock</b><span className="m-pill">Gudang A</span></div>
        <ul className="sq-list">
          {rows.map(row => (
            <li key={row.sku} className={row.count ? undefined : 'sq-live'}>
              <span className="sq-thumb" />
              <span className="sq-name">{row.name}<small>{row.sku}</small></span>
              {row.count
                ? <b className="sq-count">{row.count}</b>
                : <b className="sq-count sq-ticker"><span><i>24</i><i>23</i><i>22</i><i>21</i></span></b>}
            </li>
          ))}
        </ul>
        <div className="sq-scan">Scan to adjust</div>
      </PhoneFrame>
    </div>
  );
}
