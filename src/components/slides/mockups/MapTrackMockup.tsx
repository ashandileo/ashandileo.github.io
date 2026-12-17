import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Lang } from '../../../lib/i18n';
import { usePortfolio } from '../../home/PortfolioContext';
import { PhoneFrame } from './PhoneFrame';

type Text = Record<Lang, string>;

const menuLabel: Text = { en: 'MapTrack features', id: 'Fitur MapTrack', zh: 'MapTrack 功能' };

type Asset = { id: string; name: string; kind: string; site: string; status: string; x: number; y: number };
const assets: Asset[] = [
  { id: 'EX-04', name: 'Excavator EX-04', kind: 'Heavy plant', site: 'Clyde North Stage 4', status: 'On site', x: 74, y: 26 },
  { id: 'UT-11', name: 'Toyota HiLux UT-11', kind: 'Vehicle', site: 'Dandenong Yard', status: 'Moving', x: 22, y: 34 },
  { id: 'PT-03', name: 'Angle Grinder PT-03', kind: 'Power tool', site: 'Werribee Drainage', status: 'Assigned', x: 30, y: 82 },
  { id: 'GN-02', name: 'Generator GN-02', kind: 'Equipment', site: 'Dandenong Workshop', status: 'In repair', x: 68, y: 62 },
];

const MapScreen = () => {
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Asset | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Desktop only: focusing on a phone would zoom the page.
    if (searching && window.matchMedia('(hover: hover)').matches) input.current?.focus({ preventScroll: true });
  }, [searching]);
  const q = query.trim().toLowerCase();
  const found = assets.filter(a => !q || `${a.name} ${a.kind} ${a.site}`.toLowerCase().includes(q));
  const pick = (a: Asset) => { setPicked(a); setSearching(false); setQuery(''); };
  const pan = picked ? { transform: `translate(${50 - picked.x}%, ${42 - picked.y}%)` } : undefined;
  return (
    <>
      <div className="mt-map">
        <div className="mt-layer" style={pan}>
          <svg viewBox="0 0 100 160" preserveAspectRatio="none" overflow="visible"><path className="mt-river" d="M-150 125 C -60 100, -20 130, 25 110 S 70 125, 110 100 S 200 80, 260 95" /></svg>
          {assets.map(a => (
            <button key={a.id} type="button" aria-label={a.name} className={`mt-pin${picked?.id === a.id ? ' mt-pin--live' : ''}`} style={{ left: `${a.x}%`, top: `${a.y}%` }} onClick={() => pick(a)} />
          ))}
        </div>
        <button type="button" className="mt-search" onClick={() => setSearching(true)}>Search assets</button>
      </div>
      {picked && !searching && (
        <div className="mt-report" key={picked.id}>
          <span className="mt-dot" />
          <span><b>{picked.name}</b><small>{picked.kind} · {picked.status}</small><small>{picked.site}</small></span>
          <button type="button" className="mt-close" aria-label="Close" onClick={() => setPicked(null)}>×</button>
        </div>
      )}
      {searching && (
        <div className="mt-sheet">
          <div className="mt-field">
            <input ref={input} type="search" value={query} placeholder="Search assets" aria-label="Search assets" onChange={e => setQuery(e.target.value)} />
            <button type="button" onClick={() => { setSearching(false); setQuery(''); }}>Cancel</button>
          </div>
          <small className="mt-count">{found.length} assets</small>
          <ul className="mt-list">
            {found.map(a => (
              <li key={a.id}><button type="button" onClick={() => pick(a)}><span>{a.name}<small>{a.site}</small></span><i className="mt-ok">{a.status}</i></button></li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

const fields = [['Tracks and rollers', 'Pass / Fail'], ['Hydraulic hoses', 'Pass / Fail'], ['Hour meter', 'Number'], ['Fault notes', 'Text'], ['Operator signature', 'Signature']] as const;
const FormScreen = () => {
  const [step, setStep] = useState<'idle' | 'scan' | 'done'>('idle');
  useEffect(() => {
    if (step !== 'scan') return;
    const t = window.setTimeout(() => setStep('done'), 1800);
    return () => window.clearTimeout(t);
  }, [step]);
  return (
    <>
      <div className="m-appbar"><b>Custom form</b><span className="m-pill">{step === 'done' ? `${fields.length} fields` : 'Draft'}</span></div>
      {step === 'done' ? (
        <ul className="mt-list mt-fields">
          {fields.map(([name, type], i) => (
            <li key={name} style={{ '--i': i } as CSSProperties}><span>{name}<small>{type}</small></span><i className="mt-ai">AI</i></li>
          ))}
        </ul>
      ) : (
        <div className={`mt-photo${step === 'scan' ? ' is-scanning' : ''}`}>
          <span className="mt-photo-title">EXCAVATOR PRE-START</span>
          {fields.map(([name]) => <span key={name} className="mt-photo-row">{name}<i>☐</i></span>)}
          {step === 'scan' && <span className="mt-scanline" />}
          <small>{step === 'scan' ? 'Reading fields with AI…' : 'Photo of the paper form'}</small>
        </div>
      )}
      <button type="button" className="mt-cta" disabled={step === 'scan'} onClick={() => setStep(step === 'done' ? 'idle' : 'scan')}>
        {step === 'idle' ? 'Create fields with AI' : step === 'scan' ? 'Scanning…' : 'Scan another form'}
      </button>
    </>
  );
};

const records = [['Daily check', 'EX-04'], ['Site photo', 'Gate 2'], ['Fuel log', 'UT-11'], ['Tool return', 'PT-03']] as const;
const OfflineScreen = () => (
  <>
    <div className="m-appbar"><b>My records</b><span className="m-pill">4</span></div>
    <div className="mt-net"><span className="mt-net-on">Back online · all synced</span><span className="mt-net-off">No signal · saved on device</span></div>
    <ul className="mt-list">
      {records.map(([name, ref], i) => (
        <li key={name} style={{ '--i': i } as CSSProperties}>
          <span>{name}<small>{ref}</small></span><i className="mt-ok mt-sync">✓ Synced</i>
        </li>
      ))}
    </ul>
    <div className="mt-cta">New record</div>
  </>
);

const PdfScreen = () => (
  <>
    <div className="m-appbar"><b>Report</b><span className="m-pill">PDF</span></div>
    <div className="mt-paper">
      <b>Daily check report</b><small>Excavator EX-04</small>
      <span className="mt-rule" />
      {[92, 78, 86, 60].map((w, i) => <span key={w} className="mt-line" style={{ '--i': i, width: `${w}%` } as CSSProperties} />)}
      <span className="mt-table"><i /><i /><i /><i /><i /><i /></span>
      <span className="mt-sign">Signed</span>
    </div>
    <div className="mt-cta">Ready to print</div>
  </>
);

const features: { id: string; label: Text; hint: Text; screen: ReactNode }[] = [
  { id: 'map', screen: <MapScreen />, label: { en: 'Map', id: 'Peta', zh: '地图' }, hint: { en: 'Search and locate assets', id: 'Cari dan temukan lokasi aset', zh: '搜索并定位资产' } },
  { id: 'form', screen: <FormScreen />, label: { en: 'Forms', id: 'Formulir', zh: '表单' }, hint: { en: 'Paper form to fields with AI', id: 'Form kertas jadi field lewat AI', zh: 'AI 将纸质表单转为字段' } },
  { id: 'offline', screen: <OfflineScreen />, label: { en: 'Offline', id: 'Offline', zh: '离线' }, hint: { en: 'Keep working, sync later', id: 'Tetap kerja, sinkron nanti', zh: '离线工作，稍后同步' } },
  { id: 'report', screen: <PdfScreen />, label: { en: 'Reports', id: 'Laporan', zh: '报告' }, hint: { en: 'Turn forms into PDFs', id: 'Ubah formulir jadi PDF', zh: '将表单转为 PDF' } },
];

/** Feature menu beside a phone; choosing a feature swaps the screen; the screens themselves are small working demos. */
export function MapTrackMockup() {
  const { lang } = usePortfolio();
  const [current, setCurrent] = useState(features[0]);
  return (
    <div className="mt-demo">
      <div className="mt-menu" role="group" aria-label={menuLabel[lang]}>
        {features.map(f => (
          <button key={f.id} type="button" data-feature={f.id} aria-pressed={f.id === current.id} onClick={() => setCurrent(f)}>
            <b>{f.label[lang]}</b><small>{f.hint[lang]}</small>
          </button>
        ))}
      </div>
      <div className="mockup mockup-maptrack" role="group" aria-label={`${current.label[lang]} demo`}>
        <PhoneFrame><div key={current.id} className="mt-screen" data-screen={current.id}>{current.screen}</div></PhoneFrame>
      </div>
    </div>
  );
}
