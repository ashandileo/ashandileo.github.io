import raw from '../../content/site.json';
import type { Lang } from './i18n';

// Same order as `locales` in scripts/validate.mjs; translated arrays follow it.
export const locales = ['en', 'id'] as const;

export type Localized = string[];
type Company = { name: string; logo: string; url?: string };
export type Palette = { accent: string; accent2: string; accent3: string; ink?: string };
/** Which skeleton screen a flow preview box draws. */
export type FlowScreen = 'phone' | 'browser' | 'map' | 'pdf' | 'pos' | 'qr' | 'icon';
/** A box in a project's flow. `preview: false` keeps it on the detail-page diagram but out of the flow preview. */
export type FlowNode = {
  id: string; label: string; tone: 'accent' | 'accent2' | 'accent3' | 'ink';
  screen?: FlowScreen; caption?: Localized; stack?: string[]; badge?: string; preview?: false;
};
export type Diagram = { nodes: FlowNode[]; edges: [string, string][] };
export type BuiltGroup = { title: Localized; items: Localized[] };
/** A step in a project's story: `icon` is the id of a drawing in FeatureArt, `title` on the slide, `body` in the popup, `long` paragraphs on the detail page. `visual` is the id of a node in the project's diagram, highlighted in the story's flow preview. `illustration` is the id of a before/after drawing on the detail page. */
export type Story = { id: string; icon?: string; title: Localized; body: Localized; long: Localized[]; visual?: string; illustration?: string };
/** `alt` describes the photo; `caption` is shown under it and in the larger view. */
export type Photo = { src: string; alt: Localized; caption: Localized };
export type Stat = { value: string; label: Localized };
/** `icon` is the id of a drawing in FeatureArt. */
export type Feature = { icon: string; label: Localized };
export type Skill = { id: string; title: Localized; line: Localized; context: Localized };
export type Project = {
  slug: string; title: string; description: Localized;
  /** The title is a stand-in for the real client's name; a note says so. */
  clientRenamed?: true; label: string; companyId: string;
  sector: string; role: string; year: string; image?: string; body: string[]; contributions: string[];
  featured?: boolean; palette?: Palette; oneLiner?: Localized; problem?: Localized; built?: BuiltGroup[];
  diagram?: Diagram; stack?: string[]; period?: string; experienceIndex?: number;
  stories?: Story[]; slideTitle?: string; stats?: Stat[]; features?: Feature[];
  /** Photos from life at the company, shown at the end of the detail page. */
  gallery?: Photo[];
  /** Live site, source code. */
  /** LinkedIn embed URL for a demo post (video plays inline). */
  embed?: string;
  links?: { label: string; url: string }[];
};
type Article = {
  slug: string; title: string; description: Localized; url?: string; image: string;
  date: string; readTime: number; body?: string[];
};
type Experience = {
  period: string; companyId: string; role: string; location: string; summary: Localized;
  highlights?: Localized[]; stack?: string[];
  recommendation?: { quote: Localized; author: string; title: string; letter: string; letterLabel: Localized };
};
type Site = {
  profile: Record<string, string>;
  meta: { url: string; description: string; image: string };
  copy: Record<string, Record<string, string>>;
  projects: Project[]; articles: Article[];
  stats: Stat[]; skills: Skill[];
  socials: { label: string; url: string }[];
  experience: Experience[];
  companies: Record<string, Company>;
};

export const site = raw as unknown as Site;
export const featuredProjects: Project[] = site.projects.filter(p => p.featured);
export const sideProjects: Project[] = site.projects.filter(p => !p.featured);

/** Localized text with English fallback for translations that don't exist. */
export const localized = (value: Localized, lang: Lang): string => value[locales.indexOf(lang)] || value[0];

export const escapeHTML = (value: unknown) =>
  String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const absolute = (route: string) => new URL(route.replace(/^\//, ''), site.meta.url).href;
export const articleURL = (article: Article) => article.url || `/writing/${article.slug}/`;
/** Generated placeholder when a project has no custom image. */
export function projectImage(project: Project, i: number) {
  if (project.image) return project.image;
  const color = ['#e8e2d4', '#d6e2d9', '#dbe0ed'][i % 3];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><rect width="720" height="405" fill="${color}"/><g fill="none" stroke="#313a36" stroke-width="2"><rect x="235" y="90" width="250" height="225" rx="10"/><path d="M267 137h150m-150 24h100m-100 58h185m-185 24h185m-185 24h80"/><circle cx="430" cy="158" r="35" fill="${color}"/></g><text x="42" y="363" fill="#313a36" font-family="sans-serif" font-size="16">${String(i + 1).padStart(2, '0')} / ${escapeHTML(project.title)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
export const pageTitle = `${site.profile.name} | ${site.copy.en.role.replace(/\.$/, '')}`;

export function companyHTML(id: string, linked = true) {
  const company = site.companies[id];
  const img = `<img data-company="${escapeHTML(id)}" src="${escapeHTML(company.logo)}" width="20" height="20" alt="">${escapeHTML(company.name)}`;
  return linked && company.url
    ? `<a class="inline-company" href="${escapeHTML(company.url)}" target="_blank" rel="noreferrer">${img}</a>`
    : `<span class="inline-company">${img}</span>`;
}

/** Authored copy may contain line breaks (margin notes) and {company:id} tokens. */
export function copyHTML(key: string, text: string) {
  const html = key.startsWith('note')
    ? text.split('\n').map((line, i) => (i ? escapeHTML(line) : `<b>${escapeHTML(line)}</b>`)).join('')
    : escapeHTML(text);
  return html.replace(/\{company:([a-z0-9-]+)\}/g, (_, id) => companyHTML(id));
}

export const copy = (key: string) => copyHTML(key, site.copy.en[key]);

/** Every translated string on the homepage, keyed by the same ids as the old data-copy attributes. */
function buildLocalePacks() {
  const packs = Object.fromEntries(
    locales.map(locale => [
      locale,
      { copy: Object.fromEntries(Object.entries({ ...site.copy.en, ...site.copy[locale] }).map(([k, v]) => [k, copyHTML(k, v)])) as Record<string, string> },
    ]),
  );
  locales.forEach((locale, index) => {
    const c = packs[locale].copy;
    const pick = (values: Localized) => escapeHTML(values[index] || values[0]);
    site.projects.forEach((p, i) => { c[`project${i}Description`] = pick(p.description); });
    site.experience.forEach((item, i) => {
      c[`experience${i}Summary`] = pick(item.summary);
      item.highlights?.forEach((h, j) => { c[`experience${i}Highlight${j}`] = pick(h); });
      if (item.recommendation) {
        c[`experience${i}RecommendationQuote`] = pick(item.recommendation.quote);
        c[`experience${i}RecommendationLink`] = pick(item.recommendation.letterLabel);
      }
    });
  });
  return packs;
}

export const localePacks = buildLocalePacks();

const json = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export const structuredData = () =>
  json({ '@context': 'https://schema.org', '@type': 'Person', name: site.profile.name, url: site.meta.url, jobTitle: site.copy.en.role });
