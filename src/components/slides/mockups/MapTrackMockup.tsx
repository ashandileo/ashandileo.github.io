import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Lang } from '../../../lib/i18n';
import { usePortfolioLang } from '../../home/PortfolioContext';
import { PhoneFrame } from './PhoneFrame';

type Text = Record<Lang, string>;

const menuLabel: Text = { en: 'MapTrack features', id: 'Fitur MapTrack', zh: 'MapTrack 功能' };

type Asset = { no: number; name: string; category: string; tag: string; person: string; site: string; status: string; x: number; y: number };
const assets: Asset[] = [
  { no: 104, name: 'Hilti TE 30 Rotary Hammer', category: 'Power tool', tag: '8a41c2', person: 'Liam Carter', site: 'Docklands Tower, Level 6', status: 'Deployed', x: 72, y: 24 },
  { no: 215, name: 'Toyota 8FGU25 Forklift', category: 'Forklift', tag: 'd2fd8b', person: 'Priya Nair', site: 'Laverton North Warehouse', status: 'Deployed', x: 46, y: 58 },
  { no: 88, name: 'Makita 9566CV Angle Grinder', category: 'Power tool', tag: '5c90e1', person: 'Josh Kowalski', site: 'Werribee Drainage Upgrade', status: 'Deployed', x: 26, y: 80 },
  { no: 312, name: 'Honda EU22i Generator', category: 'Generator', tag: 'f13a07', person: 'Mei Lin Tan', site: 'Dandenong Workshop', status: 'In repair', x: 80, y: 66 },
];
const title = (a: Asset) => `#${a.no} - ${a.name}`;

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
  const found = assets.filter(a => !q || `${title(a)} ${a.category} ${a.person} ${a.site}`.toLowerCase().includes(q));
  const pick = (a: Asset) => { setPicked(a); setSearching(false); setQuery(''); };
  const pan = picked ? { transform: `translate(${50 - picked.x}%, ${30 - picked.y}%) scale(1.15)` } : undefined;
  return (
    <>
      <div className="mt-map">
        <div className="mt-layer" style={pan}>
          <svg viewBox="0 0 100 160" preserveAspectRatio="none" overflow="visible">
            <path className="mt-bay" d="M-60 170 C -10 120, 30 150, 45 125 S 90 140, 160 170 Z" />
            <path className="mt-road" d="M-60 40 L 160 70 M 10 -40 L 55 200 M -60 105 C 20 95, 60 110, 160 90 M 85 -40 C 70 40, 95 100, 75 200" />
            <path className="mt-road mt-road--thin" d="M-60 15 L 160 25 M -60 75 L 160 50 M 30 -40 L 20 200 M 65 -40 L 60 200 M -60 135 L 160 120" />
          </svg>
          {assets.map(a => (
            <button key={a.no} type="button" aria-label={title(a)} className={`mt-pin${picked?.no === a.no ? ' mt-pin--live' : ''}`} style={{ left: `${a.x}%`, top: `${a.y}%` }} onClick={() => pick(a)} />
          ))}
        </div>
        <button type="button" className="mt-search" onClick={() => setSearching(true)}><span>Search assets...</span><i>Filter</i></button>
      </div>
      {picked && !searching && (
        <div className="mt-report" key={picked.no}>
          <div className="mt-report-head">
            <span className="mt-qr" />
            <span><b>{title(picked)}</b><span className="mt-chips"><i>{picked.category}</i><i>{picked.tag}</i><i className="mt-status">{picked.status}</i></span></span>
            <button type="button" className="mt-close" aria-label="Close" onClick={() => setPicked(null)}>×</button>
          </div>
          <dl className="mt-details">
            <div><dt>Category</dt><dd>{picked.category}</dd></div>
            <div><dt>Assigned to</dt><dd>{picked.person}</dd></div>
            <div><dt>Location</dt><dd>{picked.site}</dd></div>
          </dl>
        </div>
      )}
      {searching && (
        <div className="mt-sheet">
          <div className="mt-field">
            <input ref={input} type="search" value={query} placeholder="Search assets..." aria-label="Search assets" onChange={e => setQuery(e.target.value)} />
            <button type="button" onClick={() => { setSearching(false); setQuery(''); }}>Cancel</button>
          </div>
          <small className="mt-count">{found.length} assets</small>
          <ul className="mt-list mt-assets">
            {found.map(a => (
              <li key={a.no}><button type="button" onClick={() => pick(a)}>
                <span className="mt-thumb" />
                <span><b>{title(a)} <i className="mt-status">{a.status}</i></b><small>{a.category}</small><small className="mt-meta">{a.person} · {a.site}</small></span>
              </button></li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

const fields = [['Inspection date and time', 'Date Time'], ['Building / site', 'Location'], ['Level and position', 'Text'], ['Pressure gauge in green', 'Pass / Fail'], ['Inspector signature', 'Signature']] as const;
const scopes = ['Asset', 'Person', 'Location', 'Task Procedure'];
const FormScreen = () => {
  const [step, setStep] = useState<'idle' | 'scan' | 'done'>('idle');
  const [scope, setScope] = useState(scopes[0]);
  const [file, setFile] = useState(false);
  useEffect(() => {
    if (step !== 'scan') return;
    const t = window.setTimeout(() => setStep('done'), 1800);
    return () => window.clearTimeout(t);
  }, [step]);
  if (step === 'done') return (
    <>
      <div className="m-appbar"><b>Fire extinguisher inspection</b></div>
      <div className="mt-chips mt-form-chips"><i>Draft</i><i>{scope}</i><i className="mt-status">AI prefilled</i></div>
      <div className="mt-qhead"><span>Question</span><span>Type of response</span></div>
      <ul className="mt-list mt-fields">
        {fields.map(([name, type], i) => (
          <li key={name} style={{ '--i': i } as CSSProperties}><span>{name}</span><i>{type}</i></li>
        ))}
      </ul>
      <button type="button" className="mt-cta" onClick={() => { setStep('idle'); setFile(false); }}>Prefill another form</button>
    </>
  );
  return (
    <div className="mt-modal">
      <b className="mt-modal-title">Prefill Your Forms With AI</b>
      <small>Upload a form image or PDF and let AI handle the details.</small>
      <div className="mt-scopes" role="group" aria-label="Form available on">
        {scopes.map(s => <button key={s} type="button" aria-pressed={s === scope} onClick={() => setScope(s)}>{s}</button>)}
      </div>
      <div className={`mt-drop${step === 'scan' ? ' is-scanning' : ''}`}>
        {file ? <span className="mt-file">extinguisher-check.pdf</span> : <><b>Attach files</b><small>Drag a file here, or click to browse.</small></>}
        {!file && <button type="button" className="mt-browse" onClick={() => setFile(true)}>+ Browse Files</button>}
        {step === 'scan' && <><span className="mt-scanline" /><small>Reading fields with AI…</small></>}
      </div>
      <div className="mt-modal-foot">
        <button type="button" disabled={step === 'scan'} onClick={() => setFile(false)}>Cancel</button>
        <button type="button" className="mt-cta" disabled={!file || step === 'scan'} onClick={() => setStep('scan')}>{step === 'scan' ? 'Processing…' : 'Process Now'}</button>
      </div>
    </div>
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
  const lang = usePortfolioLang();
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
