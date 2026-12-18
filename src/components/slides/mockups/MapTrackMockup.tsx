import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ComponentType } from 'react';
import type { Lang } from '../../../lib/i18n';
import { usePortfolioLang } from '../../home/PortfolioContext';
import { PhoneFrame } from './PhoneFrame';
import { useIdle, useTap, type Tap } from './teazzi/useAutoplay';

type Text = Record<Lang, string>;

const menuLabel: Text = { en: 'The parts I built', id: 'Bagian yang saya bangun', zh: '我负责开发的部分' };

type Asset = { no: number; name: string; category: string; tag: string; person: string; site: string; status: string; x: number; y: number };
const assets: Asset[] = [
  { no: 104, name: 'Hilti TE 30 Rotary Hammer', category: 'Power tool', tag: '8a41c2', person: 'Liam Carter', site: 'Docklands Tower, Level 6', status: 'Deployed', x: 72, y: 24 },
  { no: 215, name: 'Toyota 8FGU25 Forklift', category: 'Forklift', tag: 'd2fd8b', person: 'Priya Nair', site: 'Laverton North Warehouse', status: 'Deployed', x: 46, y: 58 },
  { no: 88, name: 'Makita 9566CV Angle Grinder', category: 'Power tool', tag: '5c90e1', person: 'Josh Kowalski', site: 'Werribee Drainage Upgrade', status: 'Deployed', x: 26, y: 80 },
  { no: 312, name: 'Honda EU22i Generator', category: 'Generator', tag: 'f13a07', person: 'Mei Lin Tan', site: 'Dandenong Workshop', status: 'In repair', x: 80, y: 66 },
];
const title = (a: Asset) => `#${a.no} - ${a.name}`;

/** The four screens are one field job: find the asset, inspect it, save offline, print the report.
    Each screen's main button hands the same asset on to the next one. */
type Flow = { asset: Asset; setAsset: (a: Asset) => void; next: () => void };
const FlowContext = createContext<Flow>({ asset: assets[0], setAsset: () => {}, next: () => {} });
const useFlow = () => useContext(FlowContext);

const MapScreen = () => {
  const flow = useFlow();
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
  const pick = (a: Asset) => { setPicked(a); flow.setAsset(a); setSearching(false); setQuery(''); };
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
          <button type="button" className="mt-cta mt-next" onClick={flow.next}>Inspect this asset →</button>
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

/** What OpenAI finds on the paper form, and the field type each one maps to in MapTrack's schema. */
const fields = [
  ['Date / time of check', 'Inspection date and time', 'Date Time'],
  ['Building', 'Building / site', 'Location'],
  ['Level & position', 'Level and position', 'Text'],
  ['Gauge in green? Y / N', 'Pressure gauge in green', 'Pass / Fail'],
  ['Inspected by (sign)', 'Inspector signature', 'Signature'],
] as const;
const scopes = ['Asset', 'Person', 'Location', 'Task Procedure'];
type Step = 'idle' | 'upload' | 'read' | 'detect' | 'map' | 'done';
/** How long each AI stage stays on screen before the next one. */
const stageMs: Partial<Record<Step, [Step, number]>> = { read: ['detect', 1700], detect: ['map', 2300], map: ['done', 2600] };
const stages: { id: Step; label: string }[] = [
  { id: 'read', label: 'Sending to OpenAI' }, { id: 'detect', label: 'Detecting fields' }, { id: 'map', label: 'Structured Outputs' },
];

/** The scanned paper form the inspector uploads. */
const Paper = ({ scanning }: { scanning?: boolean }) => (
  <div className={`mt-scan${scanning ? ' is-scanning' : ''}`} aria-hidden="true">
    <b>FIRE EXTINGUISHER CHECK</b>
    {fields.map(([raw]) => <span key={raw}><small>{raw}</small><i /></span>)}
    {scanning && <span className="mt-scanline" />}
  </div>
);

const FormScreen = () => {
  const flow = useFlow();
  const [step, setStep] = useState<Step>('idle');
  const [scope, setScope] = useState(scopes[0]);
  useEffect(() => {
    const next = stageMs[step];
    if (!next) return;
    const t = window.setTimeout(() => setStep(next[0]), next[1]);
    return () => window.clearTimeout(t);
  }, [step]);
  if (step === 'done') return (
    <>
      <div className="m-appbar"><b>Inspection · #{flow.asset.no}</b></div>
      <div className="mt-chips mt-form-chips"><i>Ready</i><i>{scope}</i><i className="mt-status">AI built</i></div>
      <div className="mt-qhead"><span>Question</span><span>Type of response</span></div>
      <ul className="mt-list mt-fields">
        {fields.map(([, name, type], i) => (
          <li key={name} style={{ '--i': i } as CSSProperties}><span>{name}</span><i>{type}</i></li>
        ))}
      </ul>
      <button type="button" className="mt-cta" onClick={flow.next}>Save record →</button>
    </>
  );
  if (step === 'read' || step === 'detect' || step === 'map') {
    const at = stages.findIndex(s => s.id === step);
    return (
      <div className="mt-ai">
        <ol className="mt-stages">
          {stages.map((s, i) => <li key={s.id} data-state={i < at ? 'done' : i === at ? 'now' : 'next'}>{i < at ? '✓' : i + 1}<span>{s.label}</span></li>)}
        </ol>
        {step === 'read' && <><Paper scanning /><small className="mt-ai-note">Reading the scanned form…</small></>}
        {step === 'detect' && (
          <>
            <small className="mt-ai-note">Found {fields.length} fields on the paper</small>
            <ul className="mt-found">{fields.map(([raw], i) => <li key={raw} style={{ '--i': i } as CSSProperties}>“{raw}”</li>)}</ul>
          </>
        )}
        {step === 'map' && (
          <>
            <small className="mt-ai-note">Matched to our field types with a JSON schema</small>
            <ul className="mt-map-rows">
              {fields.map(([raw, , type], i) => (
                <li key={raw} style={{ '--i': i } as CSSProperties}><span>{raw}</span><b>→</b><code>{type}</code></li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  }
  return (
    <div className="mt-modal">
      <b className="mt-modal-title">Prefill Your Forms With AI</b>
      <small>Upload a photo or PDF of a paper form. AI turns it into a ready-to-use form.</small>
      <div className="mt-scopes" role="group" aria-label="Form available on">
        {scopes.map(s => <button key={s} type="button" aria-pressed={s === scope} onClick={() => setScope(s)}>{s}</button>)}
      </div>
      <div className="mt-drop">
        {step === 'upload'
          ? <><Paper /><span className="mt-file">extinguisher-check.jpg</span></>
          : <><b>Attach files</b><small>Drag a file here, or click to browse.</small><button type="button" className="mt-browse" onClick={() => setStep('upload')}>+ Upload paper form</button></>}
      </div>
      <div className="mt-modal-foot">
        <button type="button" onClick={() => setStep('idle')}>Cancel</button>
        <button type="button" className="mt-cta" disabled={step !== 'upload'} onClick={() => setStep('read')}>Process Now</button>
      </div>
    </div>
  );
};

const records = [['Daily check', 'EX-04'], ['Site photo', 'Gate 2'], ['Fuel log', 'UT-11'], ['Tool return', 'PT-03']] as const;
const OfflineScreen = () => {
  const flow = useFlow();
  return (
  <>
    <div className="m-appbar"><b>My records</b><span className="m-pill">5</span></div>
    <div className="mt-net"><span className="mt-net-on">Back online · all synced</span><span className="mt-net-off">No signal · saved on device</span></div>
    <ul className="mt-list">
      <li style={{ '--i': 0 } as CSSProperties}><span>Inspection<small>#{flow.asset.no}</small></span><i className="mt-ok mt-sync">✓ Synced</i></li>
      {records.slice(0, 3).map(([name, ref], i) => (
        <li key={name} style={{ '--i': i + 1 } as CSSProperties}>
          <span>{name}<small>{ref}</small></span><i className="mt-ok mt-sync">✓ Synced</i>
        </li>
      ))}
    </ul>
    <button type="button" className="mt-cta" onClick={flow.next}>Generate PDF report →</button>
  </>
  );
};

const PdfScreen = () => {
  const flow = useFlow();
  return (
  <>
    <div className="m-appbar"><b>Report</b><span className="m-pill">PDF</span></div>
    <div className="mt-paper">
      <b>Inspection report</b><small>{title(flow.asset)}</small>
      <span className="mt-rule" />
      {[92, 78, 86, 60].map((w, i) => <span key={w} className="mt-line" style={{ '--i': i, width: `${w}%` } as CSSProperties} />)}
      <span className="mt-table"><i /><i /><i /><i /><i /><i /></span>
      <span className="mt-sign">Signed</span>
    </div>
    <button type="button" className="mt-cta" onClick={flow.next}>Done · back to map</button>
  </>
  );
};

const features: { id: string; label: Text; hint: Text; Screen: ComponentType }[] = [
  { id: 'map', Screen: MapScreen, label: { en: '1. Find the asset', id: '1. Cari aset', zh: '1. 找到资产' }, hint: { en: 'Search the map', id: 'Cari di peta', zh: '在地图上搜索' } },
  { id: 'form', Screen: FormScreen, label: { en: '2. Inspect it', id: '2. Inspeksi', zh: '2. 检查' }, hint: { en: 'Paper form to fields with AI', id: 'Form kertas jadi field lewat AI', zh: 'AI 将纸质表单转为字段' } },
  { id: 'offline', Screen: OfflineScreen, label: { en: '3. Save offline', id: '3. Simpan offline', zh: '3. 离线保存' }, hint: { en: 'No signal, syncs later', id: 'Tanpa sinyal, sinkron nanti', zh: '无信号，稍后同步' } },
  { id: 'report', Screen: PdfScreen, label: { en: '4. Get the report', id: '4. Dapat laporan', zh: '4. 生成报告' }, hint: { en: 'The record becomes a PDF', id: 'Catatan jadi PDF', zh: '记录生成 PDF' } },
];

/** What autoplay taps on each screen; the last tap on each is the button that leads to the next step.
    Forms waits out the AI stages (about 6.6s) before it saves. */
const tours: Record<string, Tap[]> = {
  map: [{ target: '.mt-pin:nth-of-type(2)', after: 1300 }, { target: '.mt-next', after: 2000 }],
  form: [{ target: '.mt-browse', after: 1300 }, { target: '.mt-modal-foot .mt-cta', after: 1100 }, { target: '.mt-qhead ~ .mt-cta', after: 8600 }],
  offline: [{ target: '.mt-list ~ .mt-cta', after: 4200 }],
  report: [{ target: '.mt-paper ~ .mt-cta', after: 2800 }],
};

/** The parts of MapTrack I built, as one field job in four steps beside a phone. Each screen leads into the next,
    and while nobody is using it the demo plays itself, like the Teazzi one. */
export function MapTrackMockup() {
  const lang = usePortfolioLang();
  const [current, setCurrent] = useState(features[0]);
  const [asset, setAsset] = useState(assets[0]);
  const [step, setStep] = useState(0);
  const go = (f: (typeof features)[number]) => { setCurrent(f); setStep(0); };
  const next = () => go(features[(features.indexOf(current) + 1) % features.length]);
  const root = useRef<HTMLDivElement>(null);
  const auto = useIdle(root);
  const tap = auto ? tours[current.id][step] ?? null : null;
  const dot = useTap(root, tap, `${current.id}:${step}`, () => setStep(step + 1));
  const { Screen } = current;
  return (
    <FlowContext.Provider value={{ asset, setAsset, next }}>
    <div className="mt-demo" ref={root} data-auto={auto ? '' : undefined}>
      <div className="mt-menu" role="group" aria-label={menuLabel[lang]}>
        <span className="mt-scope" aria-hidden="true">{menuLabel[lang]}</span>
        {features.map(f => (
          <button key={f.id} type="button" data-feature={f.id} aria-pressed={f.id === current.id} onClick={() => go(f)}>
            <b>{f.label[lang]}</b><small>{f.hint[lang]}</small>
          </button>
        ))}
      </div>
      <div className="mockup mockup-maptrack" role="group" aria-label={`${current.label[lang]} demo`}>
        <PhoneFrame><div key={current.id} className="mt-screen" data-screen={current.id}><Screen /></div></PhoneFrame>
      </div>
      <span className="tz-tap mt-tap" ref={dot} aria-hidden="true" />
    </div>
    </FlowContext.Provider>
  );
}
