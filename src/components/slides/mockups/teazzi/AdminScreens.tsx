import { useState, type ReactNode } from 'react';
import { Glyph, type GlyphName } from './Glyph';

/* Redrawn screens of the Teazzi back office (browser). Customers, orders and outlets are invented. */

export type AdminScreen = 'orders' | 'customers' | 'outlets' | 'banners' | 'vouchers' | 'loyalty';

const nav: { id: AdminScreen; label: string; icon: GlyphName }[] = [
  { id: 'orders', label: 'Order', icon: 'clipboard' }, { id: 'customers', label: 'Customer', icon: 'users' }, { id: 'outlets', label: 'Outlet', icon: 'store' },
  { id: 'banners', label: 'Banner', icon: 'picture' }, { id: 'vouchers', label: 'Voucher', icon: 'ticket' }, { id: 'loyalty', label: 'Loyalty', icon: 'leaf' },
];

const Table = ({ head, filters, children, empty }: { head: string[]; filters?: ReactNode[]; children: ReactNode; empty?: boolean }) => (
  <div className="ta-card">
    <table>
      <thead>
        <tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr>
        {filters && <tr className="ta-filters">{filters.map((f, i) => <td key={i}>{f}</td>)}</tr>}
      </thead>
      <tbody>{empty ? <tr><td colSpan={head.length} className="ta-empty">No results</td></tr> : children}</tbody>
    </table>
  </div>
);
const Search = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <input type="search" aria-label={label} placeholder="Search" value={value} onChange={e => onChange(e.target.value)} />
);
const Still = ({ children }: { children: ReactNode }) => <span className="ta-still">{children}</span>;
const Hint = ({ children }: { children: ReactNode }) => <p className="ta-hint"><Glyph name="info" />{children}</p>;
const has = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());

type Ask = { title: string; yes: string; run: () => void };
/** Every switch in the back office asks before it changes anything. */
function useConfirm(): [(ask: Ask) => void, ReactNode] {
  const [ask, setAsk] = useState<Ask | null>(null);
  return [setAsk, ask && (
    <div className="ta-confirm">
      <div role="group" aria-label={ask.title}>
        <b>{ask.title}</b>
        <span><button type="button" onClick={() => setAsk(null)}>Cancel</button><button type="button" className="ta-primary" onClick={() => { ask.run(); setAsk(null); }}>{ask.yes}</button></span>
      </div>
    </div>
  )];
}
const Switch = ({ on, label, disabled, onClick }: { on: boolean; label: string; disabled?: boolean; onClick: () => void }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className="ta-switch" onClick={onClick} />
);

const orders = [
  { id: 'WA26121700012', at: 'Dec 17 · 14:05', who: 'Dinda Prameswari', total: 'Rp 50.000', status: 'Preparing' },
  { id: 'WA26121700011', at: 'Dec 17 · 14:02', who: 'Bagas Wirawan', total: 'Rp 28.000', status: 'Awaiting Confirmation' },
  { id: 'WA26121700010', at: 'Dec 17 · 13:58', who: 'Clara Wijaya', total: 'Rp 87.000', status: 'Completed' },
  { id: 'WA26121700009', at: 'Dec 17 · 13:51', who: 'Rafi Mahendra', total: 'Rp 22.000', status: 'Completed' },
  { id: 'WA26121700008', at: 'Dec 17 · 13:47', who: 'Sari Lestari', total: 'Rp 59.000', status: 'Expired' },
  { id: 'WA26121700007', at: 'Dec 17 · 13:40', who: 'Kevin Halim', total: 'Rp 30.000', status: 'Completed' },
];
const orderTone: Record<string, string> = { Preparing: 'info', 'Awaiting Confirmation': 'warning', Completed: 'success', Expired: 'slate' };
function Orders() {
  const [id, setId] = useState('');
  const [who, setWho] = useState('');
  const [status, setStatus] = useState('');
  const rows = orders.filter(o => has(o.id, id) && has(o.who, who) && (!status || o.status === status));
  return (
    <>
      <Hint>Web App orders and Moka POS sales (synced every night) in one list.</Hint>
      <Table head={['Order Date', 'Order ID', 'Customer', 'Total Price', 'Order Status']} empty={!rows.length} filters={[
        <Still>Start - End</Still>, <Search label="Search order ID" value={id} onChange={setId} />, <Search label="Search customer" value={who} onChange={setWho} />, <Still>Search</Still>,
        <select aria-label="Order status" value={status} onChange={e => setStatus(e.target.value)}><option value="">All</option>{Object.keys(orderTone).map(s => <option key={s}>{s}</option>)}</select>,
      ]}>
        {rows.map(o => <tr key={o.id}><td>{o.at}</td><td className="ta-link">{o.id}</td><td>{o.who}</td><td>{o.total}</td><td><i className={`ta-badge ta-${orderTone[o.status]}`}>{o.status}</i></td></tr>)}
      </Table>
    </>
  );
}

const customers = [
  ['CUST-00917', 'Dinda Prameswari', '+62 812-0000-1101', 'Apr 3, 1998', 132, 'Addict'], ['CUST-00916', 'Bagas Wirawan', '+62 813-0000-1102', 'Jan 19, 1995', 12, 'Rookie'],
  ['CUST-00915', 'Clara Wijaya', '+62 811-0000-1103', 'Sep 7, 2001', 204, 'Fanatic'], ['CUST-00914', 'Rafi Mahendra', '+62 857-0000-1104', 'Dec 21, 1999', 38, 'Rookie'],
  ['CUST-00913', 'Sari Lestari', '+62 812-0000-1105', 'Jun 11, 1993', 341, 'Trendsetter'], ['CUST-00912', 'Kevin Halim', '+62 878-0000-1106', 'Feb 2, 1997', 64, 'Addict'],
] as const;
function Customers() {
  const [name, setName] = useState('');
  const [tier, setTier] = useState('');
  const rows = customers.filter(c => has(c[1], name) && (!tier || c[5] === tier));
  return (
    <Table head={['Cust ID', 'Cust Name', 'Cust Phone', 'Birthday', 'Lifetime Cups', 'Tier']} empty={!rows.length} filters={[
      <Still>Search</Still>, <Search label="Search customer name" value={name} onChange={setName} />, <Still>Search</Still>, <Still>Start - End</Still>, <Still>Search</Still>,
      <select aria-label="Tier" value={tier} onChange={e => setTier(e.target.value)}><option value="">All</option>{tiers.map(t => <option key={t.name}>{t.name}</option>)}</select>,
    ]}>
      {rows.map(c => <tr key={c[0]}>{c.map((v, i) => <td key={i} className={i === 0 ? 'ta-link' : undefined}>{v}</td>)}</tr>)}
    </Table>
  );
}

function Outlets() {
  const [rows, setRows] = useState([
    { id: 'OTL-00003', name: 'Teazzi Garden Mall', address: 'Jl. Taman Raya No. 8', hours: 'Mon - Sun 10:00 - 22:00 WIB', active: true, busy: false },
    { id: 'OTL-00002', name: 'Teazzi Harbour Walk', address: 'Jl. Pelabuhan No. 21', hours: 'Mon - Sun 10:00 - 22:00 WIB', active: true, busy: true },
    { id: 'OTL-00001', name: 'Teazzi Station Hub', address: 'Jl. Stasiun No. 3', hours: 'Mon - Fri 07:00 - 20:00 WIB', active: false, busy: false },
  ]);
  const [confirm, dialog] = useConfirm();
  const set = (id: string, change: Partial<(typeof rows)[number]>) => setRows(all => all.map(r => (r.id === id ? { ...r, ...change } : r)));
  return (
    <>
      <Table head={['ID', 'Name', 'Address', 'Operational Hour', 'Active', 'Busy']}>
        {rows.map(r => (
          <tr key={r.id} className={r.active ? undefined : 'ta-off'}>
            <td>{r.id}</td><td className="ta-link">{r.name}</td><td>{r.address}</td><td>{r.hours}</td>
            <td><Switch on={r.active} label={`${r.name} active`} onClick={() => confirm(r.active
              ? { title: 'Deactivate this outlet?', yes: 'Yes, deactivate', run: () => set(r.id, { active: false, busy: false }) }
              : { title: 'Activate this outlet?', yes: 'Yes, activate', run: () => set(r.id, { active: true }) })} /></td>
            <td><Switch on={r.busy} disabled={!r.active} label={`${r.name} busy`} onClick={() => confirm(r.busy
              ? { title: 'Take this outlet off busy?', yes: 'Yes, reopen orders', run: () => set(r.id, { busy: false }) }
              : { title: 'Set this outlet to busy?', yes: 'Yes, set to busy', run: () => set(r.id, { busy: true }) })} /></td>
          </tr>
        ))}
      </Table>
      {dialog}
    </>
  );
}

function Banners() {
  const [rows, setRows] = useState([
    { name: 'Osmanthus season', sub: 'Back for a short while', link: 'Category • Pure Tea', tone: 'linear-gradient(160deg,#D8A94A,#8A5A34)', on: true },
    { name: 'Meet the fruit teas', sub: 'Mango and lychee', link: 'Category • Fruit Tea', tone: 'linear-gradient(160deg,#E9A23B,#C4624A)', on: true },
    { name: 'Collect ten cups', sub: 'The next one is on us', link: 'No link', tone: 'linear-gradient(160deg,#203D96,#1C1E22)', on: true },
    { name: 'New outlet', sub: 'See you at Station Hub', link: 'No link', tone: 'linear-gradient(160deg,#79B64C,#2F5A2A)', on: false },
  ]);
  const [confirm, dialog] = useConfirm();
  const flip = (name: string) => setRows(all => {
    const row = all.find(r => r.name === name)!;
    const rest = all.filter(r => r.name !== name);
    const shown = rest.filter(r => r.on).length;
    // A banner that turns on joins the end of the shown ones; one that turns off leaves the order.
    return [...rest.slice(0, shown), { ...row, on: !row.on }, ...rest.slice(shown)];
  });
  return (
    <>
      <Hint>Banners that are switched on show on the webapp, in this order.</Hint>
      <Table head={['Order', 'Image', 'Primary Heading', 'Secondary Heading', 'Link To', 'Active']}>
        {rows.map((r, i) => (
          <tr key={r.name} className={r.on ? undefined : 'ta-off'}>
            <td>{r.on ? <><Glyph name="grip" />{i + 1}</> : '—'}</td><td><i className="ta-thumb" style={{ background: r.tone }} /></td><td className="ta-link">{r.name}</td><td>{r.sub}</td><td>{r.link}</td>
            <td><Switch on={r.on} label={`${r.name} active`} onClick={() => confirm(r.on
              ? { title: 'Turn off this banner?', yes: 'Yes, deactivate', run: () => flip(r.name) }
              : { title: 'Activate this banner?', yes: 'Yes, activate', run: () => flip(r.name) })} /></td>
          </tr>
        ))}
      </Table>
      {dialog}
    </>
  );
}

function Vouchers() {
  const [rows, setRows] = useState([
    { name: 'Birthday Treat', type: 'Birthday reward', to: 'Any drink category', how: 'On birthday', used: '31 used', on: true },
    { name: 'Trendsetter Reward', type: 'Loyalty reward', to: 'Any drink category', how: 'By tier · Trendsetter', used: '4 used', on: true },
    { name: 'Fanatic Reward', type: 'Loyalty reward', to: 'Milk Tea, Fruit Tea', how: 'By tier · Fanatic', used: '9 used', on: true },
    { name: 'Addict Reward', type: 'Loyalty reward', to: 'Milk Tea, Pure Tea', how: 'By tier · Addict', used: '18 used', on: true },
    { name: 'Rookie Reward', type: 'Loyalty reward', to: 'Pure Tea', how: 'By tier · Rookie', used: '12 used', on: false },
  ]);
  const [confirm, dialog] = useConfirm();
  const flip = (name: string) => setRows(all => all.map(r => (r.name === name ? { ...r, on: !r.on } : r)));
  return (
    <>
      <Table head={['Voucher name', 'Voucher type', 'Benefit', 'Applied to', 'Distribution', 'Usage', 'Active']}>
        {rows.map(r => (
          <tr key={r.name}>
            <td className="ta-link">{r.name}</td><td><i className={`ta-badge ta-${r.type === 'Loyalty reward' ? 'info' : 'error'}`}>{r.type}</i></td><td>Free items</td><td>{r.to}</td><td>{r.how}</td><td>{r.used}</td>
            <td><Switch on={r.on} label={`${r.name} active`} onClick={() => confirm(r.on
              ? { title: 'Turn off this voucher?', yes: 'Yes, deactivate', run: () => flip(r.name) }
              : { title: 'Activate this voucher?', yes: 'Yes, activate', run: () => flip(r.name) })} /></td>
          </tr>
        ))}
      </Table>
      {dialog}
    </>
  );
}

const tiers = [
  { name: 'Rookie', cups: '0 – 40', bg: '#FFFFFF', art: '#E0E2E6', ink: '#222222' }, { name: 'Addict', cups: '41 – 80', bg: '#203D96', art: '#1A3178', ink: '#FBFBFB' },
  { name: 'Fanatic', cups: '81 – 120', bg: '#006C32', art: '#005C29', ink: '#FBFBFB' }, { name: 'Trendsetter', cups: '121 – ∞', bg: '#222222', art: '#203D96', ink: '#FBFBFB' },
];
const TierCard = ({ tier }: { tier: (typeof tiers)[number] }) => (
  <span className="ta-tier" style={{ background: tier.bg, color: tier.ink }}>
    <svg viewBox="0 0 80 45" aria-hidden="true"><path d="M82 4C64 8 54 18 40 42M68 9c-3-6 1-8 4-9M56 20c-6-2-10 1-12 4M50 28c4 3 9 3 12 0" stroke={tier.art} /><g fill={tier.art}><circle cx="71" cy="2" r="3" /><circle cx="44" cy="23" r="3" /><circle cx="63" cy="27" r="3" /></g></svg>
    <b>{tier.name}</b><small>Active once {tier.cups.replaceAll(' ', '')} cups are collected</small>
  </span>
);
function Loyalty() {
  const [open, setOpen] = useState<(typeof tiers)[number] | null>(null);
  return (
    <>
      <Hint>The four tiers are fixed. You can change how each one looks and what it rewards.</Hint>
      <Table head={['Tier', 'Card', 'Annual qualifying cups', 'Linked voucher']}>
        {tiers.map(t => <tr key={t.name}><td className="ta-link">{t.name}</td><td><button type="button" className="ta-tier-open" aria-label={`Preview ${t.name} card`} onClick={() => setOpen(t)}><TierCard tier={t} /></button></td><td>{t.cups} cups / yr</td><td>{t.name} Reward</td></tr>)}
      </Table>
      {open && <div className="ta-confirm"><div className="ta-preview" role="group" aria-label={`${open.name} card preview`}><b>{open.name} card preview</b><TierCard tier={open} /><span><button type="button" onClick={() => setOpen(null)}>Close</button></span></div></div>}
    </>
  );
}

const screens: Record<AdminScreen, { title: string; action?: string; Screen: () => ReactNode }> = {
  orders: { title: 'Order List', Screen: Orders }, customers: { title: 'Customer List', Screen: Customers }, outlets: { title: 'Outlet List', Screen: Outlets },
  banners: { title: 'Banner List', Screen: Banners }, vouchers: { title: 'Voucher List', Screen: Vouchers }, loyalty: { title: 'Loyalty Tiers', Screen: Loyalty },
};

/** The back office shell: blue sidebar, top bar, and the chosen list. */
export function AdminApp({ screen, go }: { screen: AdminScreen; go: (screen: AdminScreen) => void }) {
  const { title, Screen } = screens[screen];
  return (
    <div className="ta-app">
      <div className="ta-side" role="group" aria-label="Back office menu">
        <b>Teazzi Webapp Admin</b>
        {nav.map(n => <button key={n.id} type="button" aria-current={n.id === screen ? 'page' : undefined} onClick={() => go(n.id)}><Glyph name={n.icon} />{n.label}</button>)}
      </div>
      <div className="ta-main">
        <div className="ta-top"><b>{title}</b><span>HQ Admin<Glyph name="down" /></span></div>
        <div className="ta-page" key={screen}><Screen /></div>
      </div>
    </div>
  );
}
