import { useState } from 'react';
import { CalendarDays, X } from 'lucide-react';
import type { DateRange } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

/** `YYYY-MM-DD` ↔ local Date, without timezone drift. */
const toDate = (s: string) => (s ? new Date(`${s}T00:00:00`) : undefined);
const toIso = (d: Date | undefined) => (d ? d.toLocaleDateString('en-CA') : '');
const show = (s: string) => toDate(s)!.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const trigger = 'flex h-9 w-full items-center gap-2 rounded-[10px] bg-fill px-3 text-left text-sm transition outline-none hover:brightness-95 dark:hover:brightness-125 focus-visible:bg-card focus-visible:shadow-[0_0_0_3.5px_rgb(0_122_255/0.28)] data-[state=open]:bg-card data-[state=open]:shadow-[0_0_0_3.5px_rgb(0_122_255/0.28)]';
const panel = 'w-auto rounded-2xl border-hairline bg-popover p-1 shadow-[0_10px_38px_-10px_rgb(0_0_0/0.3)]';

/** A single date as `YYYY-MM-DD`. */
export function DatePicker({ value, onChange, placeholder = 'Pick a date', className, required }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string; required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn(trigger, className)} aria-required={required}>
        <CalendarDays className="size-4 shrink-0 text-[#007AFF]" />
        <span className={cn('flex-1 truncate', !value && 'text-muted-foreground')}>{value ? show(value) : placeholder}</span>
      </PopoverTrigger>
      <PopoverContent className={panel} align="start">
        <Calendar mode="single" required={required} selected={toDate(value)} defaultMonth={toDate(value)} weekStartsOn={1}
          onSelect={(d: Date | undefined) => { onChange(toIso(d)); setOpen(false); }} />
        <div className="flex justify-between border-t border-hairline px-3 py-2 text-sm">
          <button type="button" className="text-muted-foreground hover:text-foreground" onClick={() => { onChange(''); setOpen(false); }} hidden={required}>Clear</button>
          <button type="button" className="ml-auto font-medium text-[#007AFF]" onClick={() => { onChange(toIso(new Date())); setOpen(false); }}>Today</button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

const PRESETS: { label: string; days: number }[] = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
];

/** A from–to range, both `YYYY-MM-DD` (either may be empty). */
export function DateRangePicker({ from, to, onChange, className }: {
  from: string; to: string; onChange: (from: string, to: string) => void; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const range: DateRange | undefined = from || to ? { from: toDate(from), to: toDate(to) } : undefined;
  const text = from && to ? `${show(from)} – ${show(to)}` : from ? `From ${show(from)}` : to ? `Until ${show(to)}` : 'Any date';
  const preset = (days: number) => {
    const start = new Date(); start.setDate(start.getDate() - days + 1);
    onChange(toIso(start), toIso(new Date())); setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn('relative', className)}>
        <PopoverTrigger className={cn(trigger, 'pr-8')}>
          <CalendarDays className="size-4 shrink-0 text-[#007AFF]" />
          <span className={cn('flex-1 truncate', !range && 'text-muted-foreground')}>{text}</span>
        </PopoverTrigger>
        {range && (
          <button type="button" aria-label="Clear dates" onClick={() => onChange('', '')}
            className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-[#8E8E93]/30 text-white hover:bg-[#8E8E93]/50">
            <X className="size-3" />
          </button>
        )}
      </div>
      <PopoverContent className={cn(panel, 'flex')} align="start">
        <div className="hidden w-36 flex-col gap-0.5 border-r border-hairline p-2 sm:flex">
          {PRESETS.map(p => (
            <button key={p.days} type="button" onClick={() => preset(p.days)} className="rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-hover">{p.label}</button>
          ))}
          <button type="button" onClick={() => { const d = new Date(); onChange(toIso(new Date(d.getFullYear(), d.getMonth(), 1)), toIso(d)); setOpen(false); }}
            className="rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-hover">This month</button>
          <button type="button" onClick={() => { onChange('', ''); setOpen(false); }} className="mt-auto rounded-lg px-2.5 py-1.5 text-left text-sm text-muted-foreground hover:bg-hover">Any date</button>
        </div>
        <Calendar mode="range" selected={range} defaultMonth={toDate(from) ?? toDate(to)} weekStartsOn={1} numberOfMonths={1}
          onSelect={r => onChange(toIso(r?.from), toIso(r?.to))} />
      </PopoverContent>
    </Popover>
  );
}
