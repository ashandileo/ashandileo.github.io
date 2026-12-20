import { PhoneFrame } from './PhoneFrame';

const reports = [
  { name: 'Fire drill', site: 'Site A', status: 'Approved', tone: 'ok' },
  { name: 'Waste logbook', site: 'Site B', status: 'In review', tone: 'live' },
  { name: 'Water quality', site: 'Site A', status: 'Draft', tone: 'draft' },
  { name: 'Disaster plan', site: 'Site C', status: 'Approved', tone: 'ok' },
];

export function HseMockup() {
  return (
    <div className="mockup mockup-hse" aria-hidden="true">
      <PhoneFrame>
        <div className="m-appbar"><b>Reports</b><span className="m-pill">K3 · Env</span></div>
        <ul className="hse-list">
          {reports.map(r => (
            <li key={r.name} className={r.tone === 'live' ? 'hse-live' : undefined}>
              <span className="hse-icon" />
              <span className="hse-name">{r.name}<small>{r.site}</small></span>
              <span className={`hse-status hse-${r.tone}`}>{r.status}</span>
            </li>
          ))}
        </ul>
      </PhoneFrame>
    </div>
  );
}
