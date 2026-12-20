/** Job tracker: shared types, validation and list logic (used by api/tracker.ts and the /tracker page). */

export const STATUSES = ['wishlist', 'applied', 'screening', 'interview', 'offer', 'rejected', 'ghosted', 'withdrawn', 'accepted'] as const;
export const CLOSING_STATUSES = ['rejected', 'ghosted', 'withdrawn', 'accepted'] as const;
export const EMPLOYMENT_TYPES = ['full-time', 'freelance', 'contract', 'part-time', 'internship'] as const;
export const WORK_ARRANGEMENTS = ['remote', 'hybrid', 'onsite'] as const;

export type Status = (typeof STATUSES)[number];
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type WorkArrangement = (typeof WORK_ARRANGEMENTS)[number];

/** Fields the user edits on an Application. Dates are `YYYY-MM-DD`. */
export type ApplicationInput = {
  company: string;
  role: string;
  appliedOn: string;
  employmentType: EmploymentType;
  workArrangement: WorkArrangement;
  location: string;
  source: string;
  url: string;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  notes: string;
};

export type StatusChange = { id: number; status: Status; changedOn: string; note: string };

/** An Application as listed: its fields plus the latest Status change. */
export type Application = ApplicationInput & {
  id: number;
  status: Status;
  statusOn: string;
  deletedAt: string | null;
};

export type Filters = {
  from: string;
  to: string;
  statuses: Status[];
  employmentTypes: EmploymentType[];
  workArrangements: WorkArrangement[];
  search: string;
};

export const emptyFilters: Filters = { from: '', to: '', statuses: [], employmentTypes: [], workArrangements: [], search: '' };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const isDate = (v: unknown): v is string => typeof v === 'string' && DATE.test(v) && !Number.isNaN(Date.parse(v));
export const isStatus = (v: unknown): v is Status => (STATUSES as readonly unknown[]).includes(v);

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const money = (v: unknown) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN;
};

/** Checks raw input; returns the clean Application or the first problem. */
export function parseApplication(raw: unknown): { ok: true; value: ApplicationInput } | { ok: false; error: string } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const value: ApplicationInput = {
    company: text(r.company, 120),
    role: text(r.role, 120),
    appliedOn: text(r.appliedOn, 10),
    employmentType: r.employmentType as EmploymentType,
    workArrangement: r.workArrangement as WorkArrangement,
    location: text(r.location, 120),
    source: text(r.source, 80),
    url: text(r.url, 500),
    salaryMin: money(r.salaryMin),
    salaryMax: money(r.salaryMax),
    currency: text(r.currency, 3).toUpperCase(),
    notes: text(r.notes, 4000),
  };
  if (!value.company) return { ok: false, error: 'Company is required' };
  if (!value.role) return { ok: false, error: 'Role is required' };
  if (!isDate(value.appliedOn)) return { ok: false, error: 'Applied date is invalid' };
  if (!(EMPLOYMENT_TYPES as readonly unknown[]).includes(value.employmentType)) return { ok: false, error: 'Employment type is invalid' };
  if (!(WORK_ARRANGEMENTS as readonly unknown[]).includes(value.workArrangement)) return { ok: false, error: 'Work arrangement is invalid' };
  if (value.url && !/^https?:\/\//i.test(value.url)) return { ok: false, error: 'Link must start with http(s)://' };
  if (Number.isNaN(value.salaryMin) || Number.isNaN(value.salaryMax)) return { ok: false, error: 'Salary must be a positive number' };
  if (value.salaryMin !== null && value.salaryMax !== null && value.salaryMin > value.salaryMax) return { ok: false, error: 'Salary min is above max' };
  if (value.currency && !/^[A-Z]{3}$/.test(value.currency)) return { ok: false, error: 'Currency must be a 3-letter code' };
  return { ok: true, value };
}

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

/** Live Applications with the same company and role (case and spacing ignored). */
export function findDuplicates(apps: Application[], company: string, role: string, exceptId?: number) {
  return apps.filter(a => !a.deletedAt && a.id !== exceptId && norm(a.company) === norm(company) && norm(a.role) === norm(role));
}

/** Applies the filters and sorts newest applied first. Trashed Applications are left out. */
export function filterApplications(apps: Application[], f: Filters) {
  const q = norm(f.search);
  return apps
    .filter(a => !a.deletedAt)
    .filter(a => (!f.from || a.appliedOn >= f.from) && (!f.to || a.appliedOn <= f.to))
    .filter(a => !f.statuses.length || f.statuses.includes(a.status))
    .filter(a => !f.employmentTypes.length || f.employmentTypes.includes(a.employmentType))
    .filter(a => !f.workArrangements.length || f.workArrangements.includes(a.workArrangement))
    .filter(a => !q || norm(a.company).includes(q) || norm(a.role).includes(q))
    .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn) || b.id - a.id);
}

/** Count of live Applications per status. */
export function countByStatus(apps: Application[]) {
  const counts = Object.fromEntries(STATUSES.map(s => [s, 0])) as Record<Status, number>;
  for (const a of apps) if (!a.deletedAt) counts[a.status]++;
  return counts;
}
