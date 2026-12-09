import raw from '../../content/site.json';

// Same order as `locales` in scripts/validate.mjs; translated arrays follow it.
export const locales = ['en', 'id', 'zh'] as const;

type Localized = string[];
type Company = { name: string; logo: string; url?: string };
type Project = {
  slug: string; title: string; description: Localized; label: string; companyId: string;
  sector: string; role: string; year: string; image?: string; body: string[]; contributions: string[];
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
  socials: { label: string; url: string }[];
  experience: Experience[];
  expertise: { title: Localized; description: Localized }[];
  companies: Record<string, Company>;
};

export const site = raw as unknown as Site;
if (site.profile.portraitMode === 'image' || !site.profile.portraitDark) site.profile.portraitDark = site.profile.portrait;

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

/** Locale packs consumed by the vanilla runtime (home.js) for client-side language switching. */
function localePacks() {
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
    site.expertise.forEach((item, i) => {
      c[`expertise${i}Title`] = pick(item.title);
      c[`expertise${i}Description`] = pick(item.description);
    });
  });
  return packs;
}

const json = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/** Replaces the old generated /assets/site-data.js. */
export const runtimeDataScript = () => {
  const articles = site.articles.map(a => ({ ...a, srcset: `${a.image} 720w`, url: articleURL(a) }));
  return `window.portfolioData=${json({ profile: site.profile, articles })};window.portfolioLocales=${json(localePacks())};`;
};

export const structuredData = () =>
  json({ '@context': 'https://schema.org', '@type': 'Person', name: site.profile.name, url: site.meta.url, jobTitle: site.copy.en.role });
