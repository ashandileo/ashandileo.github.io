import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Monitor, Moon, Sun, Briefcase, CalendarCheck, ExternalLink, Filter, Inbox, LogOut, Plus, RotateCcw, Search, Send, Trash2, Trophy, X } from 'lucide-react';
import { toast } from 'sonner';
import { NotFound } from '../shared/NotFound';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DatePicker, DateRangePicker } from './DatePicker';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';
import {
  STATUSES, CLOSING_STATUSES, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS, emptyFilters,
  filterApplications, countByStatus, findDuplicates,
  type Application, type ApplicationInput, type Filters, type Status, type StatusChange,
} from '@/lib/tracker';

const API = '/api/tracker';
const today = () => new Date().toLocaleDateString('en-CA');
const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ');
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
const AVATAR_COLORS = ['#007AFF', '#5856D6', '#AF52DE', '#FF2D55', '#FF9500', '#34C759', '#30B0C7', '#A2845E'];
const avatarColor = (name: string) => AVATAR_COLORS[[...name.toLowerCase()].reduce((h, c) => h + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
const fmtDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** Apple system colours per status. */
const STATUS_COLOR: Record<Status, string> = {
  wishlist: '#AF52DE', applied: '#007AFF', screening: '#30B0C7', interview: '#FF9500', offer: '#34C759',
  accepted: '#248A3D', rejected: '#FF3B30', ghosted: '#8E8E93', withdrawn: '#8E8E93',
};
const StatusBadge = ({ status }: { status: Status }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
    style={{ color: STATUS_COLOR[status], background: `${STATUS_COLOR[status]}1A` }}>
    <span className="size-1.5 rounded-full" style={{ background: STATUS_COLOR[status] }} />{label(status)}
  </span>
);
/** Rounded, coloured icon tile, as in macOS/iOS Settings. */
const Tile = ({ color, children, size = 'md' }: { color: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' }) => (
  <span className={cn('grid shrink-0 place-items-center text-white shadow-sm', size === 'sm' ? 'size-6 rounded-[7px] [&_svg]:size-3.5' : size === 'md' ? 'size-8 rounded-[9px] [&_svg]:size-4' : 'size-14 rounded-[16px] [&_svg]:size-7')}
    style={{ background: `linear-gradient(180deg, ${color}E6, ${color})` }}>{children}</span>
);

async function call<T>(body?: object, query = ''): Promise<T> {
  const res = await fetch(API + query, body
    ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }
    : undefined);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? `Request failed (${res.status})`), { status: res.status });
  return data as T;
}

type ThemePref = 'light' | 'dark' | 'system';
const THEME_KEY = 'tracker-theme';

/** Light/dark/system preference, saved per device; resolves "system" from the OS and follows its changes. */
function useTheme() {
  const [pref, setPref] = useState<ThemePref>('system');
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') setPref(saved);
    const mq = matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const choose = (p: ThemePref) => { setPref(p); localStorage.setItem(THEME_KEY, p); };
  const resolved: 'light' | 'dark' = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;
  return { pref, resolved, choose };
}
type Theme = ReturnType<typeof useTheme>;

const THEME_OPTIONS: { value: ThemePref; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun className="size-3.5" /> },
  { value: 'dark', label: 'Dark', icon: <Moon className="size-3.5" /> },
  { value: 'system', label: 'System', icon: <Monitor className="size-3.5" /> },
];

/** macOS-style segmented control for the appearance setting. */
function ThemeSwitch({ theme, className }: { theme: Theme; className?: string }) {
  return (
    <div className={cn('flex rounded-[9px] bg-fill p-0.5', className)} role="radiogroup" aria-label="Appearance">
      {THEME_OPTIONS.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={theme.pref === o.value} title={o.label} onClick={() => theme.choose(o.value)}
          className={cn('flex flex-1 items-center justify-center gap-1 rounded-[7px] px-2 py-1 text-xs font-medium transition',
            theme.pref === o.value ? 'bg-card text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]' : 'text-muted-foreground hover:text-foreground')}>
          {o.icon}<span className="sr-only sm:not-sr-only">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/** One tap cycles light → dark → system (mobile header). */
function ThemeCycle({ theme }: { theme: Theme }) {
  const i = THEME_OPTIONS.findIndex(o => o.value === theme.pref);
  const next = THEME_OPTIONS[(i + 1) % THEME_OPTIONS.length];
  return (
    <Button variant="ghost" size="icon" aria-label={`Appearance: ${THEME_OPTIONS[i].label}. Switch to ${next.label}`} onClick={() => theme.choose(next.value)}>
      {THEME_OPTIONS[i].icon}
    </Button>
  );
}

type Phase = 'loading' | 'login' | 'ready' | 'unavailable' | 'notfound';

export function Tracker() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [apps, setApps] = useState<Application[]>([]);
  const [error, setError] = useState('');
  const theme = useTheme();

  const load = useCallback(async () => {
    try {
      const { applications } = await call<{ applications: Application[] }>();
      setApps(applications);
      setPhase('ready');
    } catch (e) {
      const status = (e as { status?: number }).status;
      setPhase(status === 401 ? 'login' : 'unavailable');
      if (status !== 401) setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    // The tracker only runs on the Vercel deployment, where its API lives.
    if (location.hostname.endsWith('github.io')) setPhase('notfound');
    else void load();
  }, [load]);

  if (phase === 'notfound') return <NotFound />;
  return (
    <div id="tracker-root" data-theme={theme.resolved} className="min-h-svh bg-background font-sans text-foreground antialiased">
      {phase === 'loading' && <Centered><p className="text-sm text-muted-foreground">Loading…</p></Centered>}
      {phase === 'unavailable' && <Centered><p className="text-sm text-destructive">Tracker unavailable: {error}</p></Centered>}
      {phase === 'login' && <Login onDone={load} theme={theme} />}
      {phase === 'ready' && <App apps={apps} reload={load} theme={theme} onLogout={async () => { await call({ action: 'logout' }); setApps([]); setPhase('login'); }} />}
      <Toaster position="bottom-right" richColors theme={theme.resolved} />
    </div>
  );
}

const Centered = ({ children }: { children: ReactNode }) => <div className="grid min-h-svh place-items-center p-6">{children}</div>;

function Login({ onDone, theme }: { onDone: () => void; theme: Theme }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await call({ action: 'login', password }); onDone(); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <div className="relative grid min-h-svh place-items-center overflow-hidden p-6">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_20%,#BFD9FF_0%,transparent_60%),radial-gradient(50%_50%_at_85%_30%,#E5CCFF_0%,transparent_60%),radial-gradient(60%_60%_at_50%_100%,#C9F0E1_0%,transparent_60%)] dark:bg-[radial-gradient(60%_50%_at_20%_20%,#0A2A5E_0%,transparent_60%),radial-gradient(50%_50%_at_85%_30%,#3A1A5C_0%,transparent_60%),radial-gradient(60%_60%_at_50%_100%,#0B3B2E_0%,transparent_60%)]" />
      <ThemeSwitch theme={theme} className="absolute top-4 right-4 w-56" />
      <Card className="relative w-full max-w-sm gap-5 rounded-3xl border-hairline bg-glass py-8 shadow-2xl shadow-black/10 backdrop-blur-2xl">
        <CardHeader className="items-center text-center">
          <div className="mx-auto mb-3"><Tile color="#007AFF" size="lg"><Briefcase /></Tile></div>
          <CardTitle className="text-2xl font-bold tracking-tight">Job Tracker</CardTitle>
          <CardDescription>Enter your password to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={submit}>
            <div className="grid gap-2">
              <Label htmlFor="password" className="sr-only">Password</Label>
              <Input id="password" className="h-11 text-base" placeholder="Password" type="password" autoComplete="current-password" autoFocus value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="h-11 text-base" disabled={busy || !password}>{busy ? 'Signing in…' : 'Sign in'}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

type View = 'list' | 'trash';

function App({ apps, reload, onLogout, theme }: { apps: Application[]; reload: () => Promise<void>; onLogout: () => void; theme: Theme }) {
  const [view, setView] = useState<View>('list');
  const [open, setOpen] = useState<Application | 'new' | null>(null);
  const live = apps.filter(a => !a.deletedAt);
  const trash = apps.filter(a => a.deletedAt);

  const nav = (v: View, color: string, icon: ReactNode, text: string, count: number) => (
    <button
      onClick={() => setView(v)}
      className={cn('flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors',
        view === v ? 'bg-sidebar-accent' : 'hover:bg-hover')}
    >
      <Tile color={color} size="sm">{icon}</Tile><span className="flex-1 text-left">{text}</span><span className="text-xs tabular-nums text-muted-foreground">{count}</span>
    </button>
  );

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 p-2 md:block">
        <div className="flex h-full flex-col rounded-2xl border border-hairline bg-sidebar p-3 shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_8px_30px_-12px_rgb(0_0_0/0.15)] backdrop-blur-2xl">
          <div className="flex items-center gap-2.5 px-2 pt-2 pb-4">
            <Tile color="#007AFF"><Briefcase /></Tile>
            <div className="leading-tight"><p className="text-sm font-semibold">Job Tracker</p><p className="text-xs text-muted-foreground">Personal</p></div>
          </div>
          <p className="px-2 pb-1 text-[11px] font-semibold text-muted-foreground">Library</p>
          <nav className="grid gap-0.5">
            {nav('list', '#007AFF', <Inbox />, 'Applications', live.length)}
            {nav('trash', '#8E8E93', <Trash2 />, 'Trash', trash.length)}
          </nav>
          <div className="mt-auto px-1 pb-2">
            <p className="px-1 pb-1.5 text-[11px] font-semibold text-muted-foreground">Appearance</p>
            <ThemeSwitch theme={theme} />
          </div>
          <button onClick={onLogout} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground">
            <LogOut className="size-4" />Log out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-transparent bg-background/75 px-4 backdrop-blur-xl backdrop-saturate-150 md:px-8">
          <div className="flex rounded-[9px] bg-fill p-0.5 md:hidden" role="tablist">
            {(['list', 'trash'] as const).map(v => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
                className={cn('rounded-[7px] px-3 py-1 text-[13px] font-medium transition', view === v ? 'bg-card shadow-[0_1px_3px_rgb(0_0_0/0.12)]' : 'text-muted-foreground')}>
                {v === 'list' ? 'Applications' : 'Trash'}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="md:hidden"><ThemeCycle theme={theme} /></span>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={onLogout} aria-label="Log out"><LogOut className="size-4" /></Button>
            <Button size="sm" className="rounded-full px-4" onClick={() => setOpen('new')}><Plus className="size-4" />New</Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pt-2 pb-16 md:px-8">
          <div>
            <h1 className="text-[34px] leading-tight font-bold tracking-tight">{view === 'list' ? 'Applications' : 'Trash'}</h1>
            <p className="text-sm text-muted-foreground">{view === 'list' ? new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : `${trash.length} deleted`}</p>
          </div>
          {view === 'list'
            ? <ListView apps={apps} onOpen={setOpen} />
            : <TrashView trash={trash} reload={reload} />}
        </main>
      </div>

      <Dialog open={!!open} onOpenChange={o => !o && setOpen(null)}>
        <DialogContent className="flex max-h-[min(90svh,860px)] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-[22px] border-0 bg-background p-0 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.35)] sm:max-w-2xl">
          {open && <Editor key={open === 'new' ? 'new' : open.id} app={open === 'new' ? null : open} apps={apps} reload={reload} onClose={() => setOpen(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({ icon, color, title, value, hint }: { icon: ReactNode; color: string; title: string; value: number | string; hint: string }) {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <div className="flex items-center gap-2"><Tile color={color} size="sm">{icon}</Tile><span className="text-[13px] font-semibold" style={{ color }}>{title}</span></div>
      <p className="mt-3 text-[32px] leading-none font-bold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function MultiFilter<T extends string>({ title, options, value, onChange }: { title: string; options: readonly T[]; value: T[]; onChange: (v: T[]) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="sm" className="h-9 font-medium">
          <Filter className="size-3.5" />{title}
          {value.length > 0 && <Badge variant="secondary" className="ml-1 rounded-sm px-1.5 font-normal">{value.length}</Badge>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuLabel>{title}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {options.map(o => (
          <DropdownMenuCheckboxItem key={o} checked={value.includes(o)} onSelect={e => e.preventDefault()} onCheckedChange={() => onChange(toggle(value, o))}>
            {label(o)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ListView({ apps, onOpen }: { apps: Application[]; onOpen: (a: Application) => void }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const set = (patch: Partial<Filters>) => setFilters(f => ({ ...f, ...patch }));
  const counts = useMemo(() => countByStatus(apps), [apps]);
  const shown = filterApplications(apps, filters);
  const total = apps.filter(a => !a.deletedAt).length;
  const inProgress = counts.applied + counts.screening + counts.interview;
  const replied = total - counts.wishlist - counts.applied - counts.ghosted;
  const filtered = JSON.stringify(filters) !== JSON.stringify(emptyFilters);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat color="#007AFF" icon={<Send />} title="Total" value={total} hint={`${counts.wishlist} on the wishlist`} />
        <Stat color="#FF9500" icon={<Inbox />} title="In progress" value={inProgress} hint={`${counts.applied} waiting for a reply`} />
        <Stat color="#5856D6" icon={<CalendarCheck />} title="Interviewing" value={counts.interview} hint={`${counts.screening} in screening`} />
        <Stat color="#34C759" icon={<Trophy />} title="Offers" value={counts.offer + counts.accepted} hint={total ? `${Math.round((replied / total) * 100)}% response rate` : 'No replies yet'} />
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {STATUSES.map(s => {
          const on = filters.statuses.includes(s);
          return (
            <button key={s} onClick={() => set({ statuses: toggle(filters.statuses, s) })}
              className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition active:scale-95"
              style={on ? { background: STATUS_COLOR[s], color: '#fff' } : { background: 'var(--card)' }}>
              {!on && <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[s] }} />}
              {label(s)} <span className={cn('tabular-nums', on ? 'text-white/80' : 'text-muted-foreground')}>{counts[s]}</span>
            </button>
          );
        })}
      </div>

      <Card className="gap-0 overflow-hidden rounded-2xl border-0 py-0 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
        <div className="flex flex-wrap items-center gap-2 border-b p-3">
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-9 pl-8" placeholder="Search company or role…" value={filters.search} onChange={e => set({ search: e.target.value })} />
          </div>
          <DateRangePicker className="w-full sm:w-64" from={filters.from} to={filters.to} onChange={(from, to) => set({ from, to })} />
          <MultiFilter title="Status" options={STATUSES} value={filters.statuses} onChange={statuses => set({ statuses })} />
          <MultiFilter title="Type" options={EMPLOYMENT_TYPES} value={filters.employmentTypes} onChange={employmentTypes => set({ employmentTypes })} />
          <MultiFilter title="Arrangement" options={WORK_ARRANGEMENTS} value={filters.workArrangements} onChange={workArrangements => set({ workArrangements })} />
          {filtered && <Button variant="ghost" size="sm" className="h-9" onClick={() => setFilters(emptyFilters)}>Reset<X className="size-3.5" /></Button>}
          <span className="ml-auto text-xs text-muted-foreground">{shown.length} of {total}</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-4">Company</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Arrangement</TableHead>
              <TableHead className="pr-4 text-right">Applied</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map(a => (
              <TableRow key={a.id} className="cursor-pointer border-border/60 hover:bg-hover" onClick={() => onOpen(a)}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-white uppercase" style={{ background: avatarColor(a.company) }}>{a.company.slice(0, 1)}</span>
                    <div className="min-w-0"><p className="truncate font-medium">{a.company}</p>{a.location && <p className="truncate text-xs text-muted-foreground">{a.location}</p>}</div>
                  </div>
                </TableCell>
                <TableCell className="max-w-56 truncate">{a.role}</TableCell>
                <TableCell><div className="flex flex-col items-start gap-0.5"><StatusBadge status={a.status} /><span className="text-xs text-muted-foreground">{fmtDate(a.statusOn)}</span></div></TableCell>
                <TableCell className="text-muted-foreground">{label(a.employmentType)}</TableCell>
                <TableCell className="text-muted-foreground">{label(a.workArrangement)}</TableCell>
                <TableCell className="pr-4 text-right tabular-nums text-muted-foreground">{fmtDate(a.appliedOn)}</TableCell>
              </TableRow>
            ))}
            {!shown.length && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="h-40 text-center text-muted-foreground">
                  {filtered ? 'No applications match these filters.' : 'No applications yet. Add your first one.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}

/** A destructive action behind an "are you sure" dialog. */
function Confirm({ title, description, action, onConfirm, children }: { title: string; description: string; action: string; onConfirm: () => void; children: ReactNode }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={onConfirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function TrashView({ trash, reload }: { trash: Application[]; reload: () => Promise<void> }) {
  const act = async (body: object, done: string) => {
    try { await call(body); await reload(); toast.success(done); }
    catch (e) { toast.error((e as Error).message); }
  };
  return (
    <Card className="gap-0 overflow-hidden rounded-2xl border-0 py-0 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <div className="flex flex-wrap items-center gap-3 border-b p-4">
        <p className="flex-1 text-sm text-muted-foreground">Deleted applications stay here until you restore them or delete them for good. They are not counted anywhere.</p>
        {trash.length > 0 && (
          <Confirm title={`Empty Trash?`} description={`${trash.length} application${trash.length > 1 ? 's' : ''} and their timelines will be deleted forever. This can't be undone.`}
            action="Empty Trash" onConfirm={() => void act({ action: 'emptyTrash' }, 'Trash emptied')}>
            <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-3.5" />Empty Trash</Button>
          </Confirm>
        )}
      </div>
      <Table>
        <TableHeader><TableRow className="hover:bg-transparent"><TableHead className="pl-4">Company</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Applied</TableHead><TableHead className="pr-4" /></TableRow></TableHeader>
        <TableBody>
          {trash.map(a => (
            <TableRow key={a.id}>
              <TableCell className="pl-4 font-medium">{a.company}</TableCell>
              <TableCell>{a.role}</TableCell>
              <TableCell><StatusBadge status={a.status} /></TableCell>
              <TableCell className="text-muted-foreground">{fmtDate(a.appliedOn)}</TableCell>
              <TableCell className="pr-4">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => void act({ action: 'restore', id: a.id }, `${a.company} restored`)}><RotateCcw className="size-3.5" />Restore</Button>
                  <Confirm title={`Delete ${a.company} forever?`} description="This application and its timeline will be permanently deleted. This can't be undone."
                    action="Delete forever" onConfirm={() => void act({ action: 'purge', id: a.id }, `${a.company} deleted forever`)}>
                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-3.5" />Delete forever</Button>
                  </Confirm>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {!trash.length && <TableRow className="hover:bg-transparent"><TableCell colSpan={5} className="h-40 text-center text-muted-foreground">Trash is empty.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </Card>
  );
}

const blank = (): ApplicationInput => ({
  company: '', role: '', appliedOn: today(), employmentType: 'full-time', workArrangement: 'remote',
  location: '', source: '', url: '', salaryMin: null, salaryMax: null, currency: 'IDR', notes: '',
});

function Field({ label: text, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <div className={cn('grid gap-1.5', className)}><Label className="text-xs font-medium text-muted-foreground">{text}</Label>{children}</div>;
}
/** An iOS-style grouped section: small caps title above a white rounded card. */
const Group = ({ title, children, className }: { title: string; children: ReactNode; className?: string }) => (
  <div className="col-span-2">
    <p className="mb-1.5 px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{title}</p>
    <div className={cn('grid grid-cols-2 gap-3 rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]', className)}>{children}</div>
  </div>
);

function Choice<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <Select value={value} onValueChange={v => onChange(v as T)}>
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(o => <SelectItem key={o} value={o}>{label(o)}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function Editor({ app, apps, reload, onClose }: { app: Application | null; apps: Application[]; reload: () => Promise<void>; onClose: () => void }) {
  const [form, setForm] = useState<ApplicationInput>(() => (app ? { ...app } : blank()));
  const [initialStatus, setInitialStatus] = useState<Status>('applied');
  const [busy, setBusy] = useState(false);
  const dupes = form.company && form.role ? findDuplicates(apps, form.company, form.role, app?.id) : [];
  const set = (patch: Partial<ApplicationInput>) => setForm(f => ({ ...f, ...patch }));
  const num = (v: string) => (v === '' ? null : Number(v));

  const run = async (fn: () => Promise<unknown>, done?: string, close = false) => {
    setBusy(true);
    try { await fn(); await reload(); if (done) toast.success(done); if (close) onClose(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    void run(() => call(app ? { action: 'update', id: app.id, application: form } : { action: 'create', application: form, status: initialStatus }),
      app ? 'Changes saved' : `${form.company} added`, true);
  };

  return (
    <>
      <DialogHeader className="flex-row items-center gap-3 border-b border-hairline bg-glass px-5 py-4 text-left backdrop-blur-xl">
        {app
          ? <span className="grid size-11 shrink-0 place-items-center rounded-full text-lg font-semibold text-white uppercase" style={{ background: avatarColor(app.company) }}>{app.company.slice(0, 1)}</span>
          : <Tile color="#007AFF"><Plus /></Tile>}
        <div className="min-w-0 flex-1 pr-8">
          <DialogTitle className="truncate text-lg font-bold tracking-tight">{app ? app.company : 'New application'}</DialogTitle>
          <DialogDescription className="flex items-center gap-2 truncate">
            {app ? <>{app.role}<StatusBadge status={app.status} /></> : 'Log a job you applied for.'}
          </DialogDescription>
        </div>
      </DialogHeader>

      <div className="flex-1 overflow-y-auto">
      <form id="application-form" className="grid grid-cols-2 gap-5 p-5" onSubmit={save}>
        <Group title="Job">
        <Field label="Company *"><Input required value={form.company} onChange={e => set({ company: e.target.value })} /></Field>
        <Field label="Role *"><Input required value={form.role} onChange={e => set({ role: e.target.value })} /></Field>
        {dupes.length > 0 && (
          <p className="col-span-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            You already logged this role (applied {dupes.map(d => fmtDate(d.appliedOn)).join(', ')}). You can still save it.
          </p>
        )}
        </Group>
        <Group title="Details">
        <Field label="Applied on *"><DatePicker required value={form.appliedOn} onChange={appliedOn => set({ appliedOn })} /></Field>
        {app ? <div /> : <Field label="Status"><Choice value={initialStatus} options={STATUSES} onChange={setInitialStatus} /></Field>}
        <Field label="Employment type"><Choice value={form.employmentType} options={EMPLOYMENT_TYPES} onChange={employmentType => set({ employmentType })} /></Field>
        <Field label="Work arrangement"><Choice value={form.workArrangement} options={WORK_ARRANGEMENTS} onChange={workArrangement => set({ workArrangement })} /></Field>
        <Field label="Location"><Input placeholder="City, country" value={form.location} onChange={e => set({ location: e.target.value })} /></Field>
        <Field label="Source"><Input placeholder="LinkedIn, Glints, referral…" value={form.source} onChange={e => set({ source: e.target.value })} /></Field>
        <Field label="Job link" className="col-span-2"><Input type="url" placeholder="https://" value={form.url} onChange={e => set({ url: e.target.value })} /></Field>
        </Group>
        <Group title="Salary" className="grid-cols-[1fr_1fr_5rem]">
          <Field label="Salary min"><Input type="number" min={0} value={form.salaryMin ?? ''} onChange={e => set({ salaryMin: num(e.target.value) })} /></Field>
          <Field label="Salary max"><Input type="number" min={0} value={form.salaryMax ?? ''} onChange={e => set({ salaryMax: num(e.target.value) })} /></Field>
          <Field label="Currency"><Input maxLength={3} value={form.currency} onChange={e => set({ currency: e.target.value.toUpperCase() })} /></Field>
        </Group>
        <Group title="Notes" className="grid-cols-1"><Textarea rows={4} aria-label="Notes" placeholder="Anything worth remembering…" value={form.notes} onChange={e => set({ notes: e.target.value })} /></Group>
      </form>

      {app && <div className="px-5 pb-5"><Timeline app={app} busy={busy} run={run} /></div>}

      </div>

      <footer className="flex items-center gap-2 border-t border-hairline bg-glass px-5 py-3 backdrop-blur-xl">
        {app && (
        <div>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={busy}><Trash2 className="size-4" />Move to Trash</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Move {app.company} to Trash?</AlertDialogTitle>
                <AlertDialogDescription>It disappears from your list and stats. You can restore it from Trash anytime.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={() => void run(() => call({ action: 'trash', id: app.id }), `${app.company} moved to Trash`, true)}>Move to Trash</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        )}
        <div className="ml-auto flex items-center gap-2">
          {app?.url && <Button variant="ghost" size="sm" asChild><a href={app.url} target="_blank" rel="noreferrer">Job post<ExternalLink className="size-3.5" /></a></Button>}
          <Button type="button" variant="secondary" className="rounded-full px-4" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="application-form" className="rounded-full px-5" disabled={busy}>{app ? 'Save' : 'Add'}</Button>
        </div>
      </footer>
    </>
  );
}

function Timeline({ app, busy, run }: { app: Application; busy: boolean; run: (fn: () => Promise<unknown>, done?: string) => Promise<void> }) {
  const [changes, setChanges] = useState<StatusChange[]>([]);
  const next = STATUSES[Math.min(STATUSES.indexOf(app.status) + 1, STATUSES.indexOf('offer'))];
  const [status, setStatus] = useState<Status>((CLOSING_STATUSES as readonly Status[]).includes(app.status) ? app.status : next);
  const [changedOn, setChangedOn] = useState(today());
  const [note, setNote] = useState('');

  const fetchChanges = useCallback(async () => {
    const { changes } = await call<{ changes: StatusChange[] }>(undefined, `?id=${app.id}`);
    setChanges(changes);
  }, [app.id]);
  useEffect(() => { void fetchChanges(); }, [fetchChanges]);

  const add = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => { await call({ action: 'status', id: app.id, status, changedOn, note }); setNote(''); await fetchChanges(); }, `Moved to ${label(status)}`);
  };

  return (
    <section>
      <p className="mb-1.5 px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Timeline</p>
      <div className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <form className="mb-5 grid gap-2 sm:grid-cols-[9rem_9.5rem_1fr_auto]" onSubmit={add}>
        <Choice value={status} options={STATUSES} onChange={setStatus} />
        <DatePicker required value={changedOn} onChange={setChangedOn} />
        <Input placeholder="Note, e.g. HR call 30 min" value={note} onChange={e => setNote(e.target.value)} />
        <Button type="submit" className="rounded-full" disabled={busy}>Add</Button>
      </form>
      <ol className="relative ml-2 border-l">
        {changes.map(c => (
          <li key={c.id} className="group mb-4 ml-5 last:mb-0">
            <span className="absolute -left-[6px] mt-1.5 size-3 rounded-full border-2 border-card" style={{ background: STATUS_COLOR[c.status] }} />
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={c.status} />
              <span className="text-xs text-muted-foreground">{fmtDate(c.changedOn)}</span>
              {changes.length > 1 && (
                <button className="ml-auto text-xs text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-destructive" disabled={busy}
                  onClick={() => void run(async () => { await call({ action: 'unstatus', changeId: c.id }); await fetchChanges(); }, 'Step removed')}>
                  Remove
                </button>
              )}
            </div>
            {c.note && <p className="mt-1 text-sm text-muted-foreground">{c.note}</p>}
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}
