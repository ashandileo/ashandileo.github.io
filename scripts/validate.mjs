import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Order matters: translated arrays in content/site.json follow this order.
export const locales = ['en','id'];

// Skeleton screens a flow preview box can draw (FlowScreen in src/lib/site.ts).
const screens = ['phone','browser','map','pdf','pos','qr','icon'];

// Drawings in src/components/slides/FeatureArt.tsx.
const icons = ['pos','qris','form','offline','badge','tea','shield','growth','laptop','map'];

export function validate(site) {
  const fail = (key, message) => { throw new Error(`content/site.json → ${key}: ${message}`); };
  const text = (value,key) => { if (typeof value !== 'string' || !value.trim()) fail(key,'must be a non-empty string'); };
  const icon = (value,key) => { if (!icons.includes(value)) fail(key,`must be one of ${icons.join(', ')}`); };
  const url = (value,key) => {
    text(value,key);
    if (/\s|[<>"'`\\]/u.test(value)) fail(key,'must be a URL without spaces or markup');
    if (value.startsWith('/') && !value.startsWith('//') && !value.split('/').includes('..')) return;
    let parsed; try { parsed = new URL(value); } catch { fail(key,'use an https:// URL or a site-relative /path/'); }
    if (!['https:','http:'].includes(parsed.protocol) || parsed.username || parsed.password) fail(key,'only HTTP(S) or local paths are allowed');
  };
  if (!site || typeof site !== 'object') fail('root','must be an object');
  for (const key of ['profile','meta','copy']) if (!site[key] || typeof site[key] !== 'object') fail(key,'is required');
  for (const key of ['name','initials','location','timezone','timeLabel','email','slogan']) text(site.profile[key],`profile.${key}`);
  if (!/^[^\s<>"'@]+@[^\s<>"'@]+\.[^\s<>"'@]+$/.test(site.profile.email)) fail('profile.email','must be an email address');
  if (site.profile.initials.length > 3) fail('profile.initials','use 1–3 characters');
  try { new Intl.DateTimeFormat('en',{timeZone:site.profile.timezone}); } catch { fail('profile.timezone','use an IANA timezone, e.g. Asia/Jakarta'); }
  if (!['sprite','image'].includes(site.profile.portraitMode)) fail('profile.portraitMode','must be sprite or image');
  for (const key of ['portrait','experienceUrl','writingUrl']) url(site.profile[key],`profile.${key}`);
  if (!site.profile.portrait.startsWith('/assets/')) fail('profile.portrait','must be a local /assets/ image');
  url(site.meta.url,'meta.url');
  const origin = new URL(site.meta.url);
  if (!site.meta.url.endsWith('/') || origin.search || origin.hash) fail('meta.url','use an absolute URL ending in /, with no query or fragment');
  text(site.meta.description,'meta.description');
  if (!site.companies || typeof site.companies !== 'object' || Array.isArray(site.companies)) fail('companies','must be an object of company definitions');
  for(const [id,company] of Object.entries(site.companies)) {
    if(!/^[a-z0-9-]+$/.test(id)) fail('companies','use lowercase company IDs');
    text(company.name,`companies.${id}.name`); if(company.url !== undefined) url(company.url,`companies.${id}.url`); url(company.logo,`companies.${id}.logo`);
    if(!company.logo.startsWith('/assets/')) fail(`companies.${id}.logo`,'must be a local /assets/ logo');
  }
  url(site.meta.image,'meta.image');
  if (!/^\/assets\/.+\.(png|jpe?g|webp)$/i.test(site.meta.image)) fail('meta.image','use a local PNG, JPEG, or WebP (1200 × 630 recommended)');
  const requiredCopy = ['role','introOne','introTwo','introThree','letsTalk','openNotes','workHeading','workAside','writingHeading','writingIntro','allWriting','shelfHint','linkedinHistory','viewCv','contactHeading','contactCopy','rotateHint','readArticle','notePortrait','noteType','noteWork','noteShelf','noteContact'];
  for (const locale of locales) {
    if (!site.copy[locale]) fail(`copy.${locale}`,'is required');
    for (const key of requiredCopy) text(site.copy[locale][key],`copy.${locale}.${key}`);
    for (const [key,value] of Object.entries(site.copy[locale])) {
      text(value,`copy.${locale}.${key}`);
      for(const match of value.matchAll(/\{company:([^}]+)\}/g)) if(!site.companies[match[1]]) fail(`copy.${locale}.${key}`,`unknown company ${match[1]}`);
    }
  }
  for (const group of ['projects','articles','socials','experience']) if (!Array.isArray(site[group])) fail(group,'must be an array');
  for (const key of ['demoNotice','experienceHeading','experienceAside','experienceIntro']) for (const locale of locales) text(site.copy[locale][key],`copy.${locale}.${key}`);
  if (!site.articles.length) fail('articles','keep at least one article for the interactive bookshelf');
  for (const group of ['projects','articles']) {
    const seen = new Set();
    site[group].forEach((item,i) => {
      const key = `${group}[${i}]`;
      if (!item || typeof item !== 'object') fail(key,'must be an object');
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) fail(`${key}.slug`,'use lowercase words separated by hyphens');
      if (seen.has(item.slug)) fail(`${key}.slug`,'must be unique');
      seen.add(item.slug);
      text(item.title,`${key}.title`);
      for (const prop of ['description','body']) {
        if (prop === 'body' && group === 'articles' && item.url !== undefined) continue;
        if (!Array.isArray(item[prop]) || !item[prop].length) fail(`${key}.${prop}`,'must be a non-empty array of text');
        item[prop].forEach((value,j) => text(value,`${key}.${prop}[${j}]`));
      }
      if (group === 'projects') {
        for (const prop of ['role','year','sector','label']) text(item[prop],`${key}.${prop}`);
        if(!site.companies[item.companyId]) fail(`${key}.companyId`,'must match an ID in companies');
        if (item.image) { url(item.image,`${key}.image`); if(!item.image.startsWith('/assets/')) fail(`${key}.image`,'must be a local /assets/ image'); }
        if(!Array.isArray(item.contributions) || !item.contributions.length) fail(`${key}.contributions`,'must be a non-empty list');
        item.contributions.forEach((value,j)=>text(value,`${key}.contributions[${j}]`));
        const hex = (value,k) => { if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) fail(k,'use a six-digit hex color'); };
        const loc = (value,k) => {
          if (!Array.isArray(value) || value.length < 1 || value.length > 2) fail(k,`must be 1–2 strings in ${locales.join(', ')} order (English only is fine)`);
          value.forEach((v,n)=>text(v,`${k}[${n}]`));
        };
        if (item.featured !== undefined && typeof item.featured !== 'boolean') fail(`${key}.featured`,'must be true or false');
        if (item.palette !== undefined) {
          if (!item.palette || typeof item.palette !== 'object') fail(`${key}.palette`,'must be an object');
          for (const c of ['accent','accent2','accent3']) hex(item.palette[c],`${key}.palette.${c}`);
          if (item.palette.ink !== undefined) hex(item.palette.ink,`${key}.palette.ink`);
        }
        for (const prop of ['oneLiner','problem']) if (item[prop] !== undefined) loc(item[prop],`${key}.${prop}`);
        if (item.built !== undefined) {
          if (!Array.isArray(item.built) || !item.built.length) fail(`${key}.built`,'must be a non-empty list of groups');
          item.built.forEach((group,g)=>{
            if (!group || typeof group !== 'object') fail(`${key}.built[${g}]`,'must be an object with title and items');
            loc(group.title,`${key}.built[${g}].title`);
            if (!Array.isArray(group.items) || !group.items.length) fail(`${key}.built[${g}].items`,'must be a non-empty list');
            group.items.forEach((entry,n)=>loc(entry,`${key}.built[${g}].items[${n}]`));
          });
        }
        if (item.slideTitle !== undefined) text(item.slideTitle,`${key}.slideTitle`);
        if (item.clientRenamed !== undefined && item.clientRenamed !== true) fail(`${key}.clientRenamed`,'must be true when present');
        if (item.stories !== undefined) {
          if (!Array.isArray(item.stories) || !item.stories.length) fail(`${key}.stories`,'must be a non-empty list of stories');
          const storyIds = new Set();
          const visuals = (item.diagram?.nodes ?? []).filter(node=>node?.preview !== false).map(node=>node.id);
          item.stories.forEach((story,n)=>{
            const sk = `${key}.stories[${n}]`;
            if (!story || typeof story !== 'object') fail(sk,'must be an object with id, title, body and long');
            if (typeof story.id !== 'string' || !/^[a-z0-9-]+$/.test(story.id)) fail(`${sk}.id`,'use lowercase letters, digits and hyphens');
            if (storyIds.has(story.id)) fail(`${sk}.id`,'must be unique within the project');
            storyIds.add(story.id);
            loc(story.title,`${sk}.title`);
            loc(story.body,`${sk}.body`);
            if (!Array.isArray(story.long) || !story.long.length) fail(`${sk}.long`,'must be a non-empty list of paragraphs');
            story.long.forEach((para,m)=>loc(para,`${sk}.long[${m}]`));
            if (story.visual !== undefined && !visuals.includes(story.visual)) fail(`${sk}.visual`,"must be the id of a previewed node in this project's diagram");
            if (story.icon !== undefined) icon(story.icon,`${sk}.icon`);
          });
        }
        if (item.diagram !== undefined) {
          const diagram = item.diagram;
          if (!diagram || !Array.isArray(diagram.nodes) || !diagram.nodes.length) fail(`${key}.diagram.nodes`,'must be a non-empty list');
          const ids = new Set();
          diagram.nodes.forEach((node,n)=>{
            if (!/^[a-z0-9-]+$/.test(node?.id)) fail(`${key}.diagram.nodes[${n}].id`,'use lowercase letters, digits and hyphens');
            if (ids.has(node.id)) fail(`${key}.diagram.nodes[${n}].id`,'must be unique');
            ids.add(node.id);
            text(node.label,`${key}.diagram.nodes[${n}].label`);
            if (!['accent','accent2','accent3','ink'].includes(node.tone)) fail(`${key}.diagram.nodes[${n}].tone`,'must be accent, accent2, accent3 or ink');
            const nk = `${key}.diagram.nodes[${n}]`;
            if (node.preview !== undefined && node.preview !== false) fail(`${nk}.preview`,'must be false when present');
            if (node.screen !== undefined && !screens.includes(node.screen)) fail(`${nk}.screen`,`must be one of ${screens.join(', ')}`);
            if (node.preview !== false) {
              if (node.screen === undefined) fail(`${nk}.screen`,`is required on a previewed node: one of ${screens.join(', ')}`);
              loc(node.caption,`${nk}.caption`);
            }
            if (node.stack !== undefined) {
              if (!Array.isArray(node.stack)) fail(`${nk}.stack`,'must be a list of tool names');
              node.stack.forEach((value,j)=>text(value,`${nk}.stack[${j}]`));
            }
            if (node.badge !== undefined) text(node.badge,`${nk}.badge`);
          });
          if (!Array.isArray(diagram.edges)) fail(`${key}.diagram.edges`,'must be a list of [from, to] pairs');
          diagram.edges.forEach((edge,n)=>{
            if (!Array.isArray(edge) || edge.length !== 2 || !edge.every(id=>ids.has(id))) fail(`${key}.diagram.edges[${n}]`,'must be a [from, to] pair of node ids');
          });
          const indeg=new Map([...ids].map(id=>[id,0]));
          diagram.edges.forEach(([,to])=>indeg.set(to,indeg.get(to)+1));
          const queue=[...ids].filter(id=>!indeg.get(id));
          let seen=0;
          while (queue.length) {
            const id=queue.pop(); seen++;
            diagram.edges.forEach(([from,to])=>{ if (from===id && !(indeg.set(to,indeg.get(to)-1).get(to))) queue.push(to); });
          }
          if (seen!==ids.size) fail(`${key}.diagram.edges`,'must not contain a cycle');
        }
        if (item.stack !== undefined) {
          if (!Array.isArray(item.stack) || !item.stack.length) fail(`${key}.stack`,'must be a non-empty list of tools');
          item.stack.forEach((value,j)=>text(value,`${key}.stack[${j}]`));
        }
        if (item.gallery !== undefined) {
          if (!Array.isArray(item.gallery) || !item.gallery.length) fail(`${key}.gallery`,'must be a non-empty list of photos');
          item.gallery.forEach((photo,j)=>{ text(photo?.src,`${key}.gallery[${j}].src`); loc(photo.alt,`${key}.gallery[${j}].alt`); loc(photo.caption,`${key}.gallery[${j}].caption`); });
        }
        if (item.period !== undefined) text(item.period,`${key}.period`);
        if (item.experienceIndex !== undefined && (!Number.isInteger(item.experienceIndex) || !site.experience[item.experienceIndex])) fail(`${key}.experienceIndex`,'must be the index of an experience entry');
      }
      else {
        for (const prop of ['short','publication']) text(item[prop],`${key}.${prop}`);
        if (!Array.isArray(item.category) || !item.category.length) fail(`${key}.category`,'must be an array of labels');
        item.category.forEach((value,j) => text(value,`${key}.category[${j}]`));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || Number.isNaN(Date.parse(item.date)) || new Date(item.date).toISOString().slice(0,10)!==item.date) fail(`${key}.date`,'use a real YYYY-MM-DD date');
        if (!Number.isInteger(item.readTime) || item.readTime < 1) fail(`${key}.readTime`,'must be a positive whole number');
        if (!/^#[a-f\d]{6}$/i.test(item.coverColor)) fail(`${key}.coverColor`,'use a six-digit hex color');
        url(item.image,`${key}.image`);
        if (!item.image.startsWith('/assets/')) fail(`${key}.image`,'must be a local /assets/ image');
        if (item.url !== undefined && !/^https:\/\//.test(item.url)) fail(`${key}.url`,'must be an absolute https:// URL to the published article');
      }
    });
  }
  const loc3 = (value,k) => {
    if (!Array.isArray(value) || value.length !== locales.length) fail(k,`must be ${locales.length} strings in ${locales.join(', ')} order`);
    value.forEach((v,n)=>text(v,`${k}[${n}]`));
  };
  const stat = (s,k) => { if (!s || typeof s !== 'object') fail(k,'must be an object with value and label'); text(s.value,`${k}.value`); loc3(s.label,`${k}.label`); };
  if (!Array.isArray(site.stats) || site.stats.length !== 1) fail('stats','must hold exactly one stat, the client countries badge');
  site.stats.forEach((s,i)=>stat(s,`stats[${i}]`));
  const skillIds = ['orders','operations','field','form-builder'];
  if (!Array.isArray(site.skills) || site.skills.map(s=>s?.id).join() !== skillIds.join()) fail('skills',`must list skills ${skillIds.join(', ')} in that order`);
  site.skills.forEach((s,i)=>{
    loc3(s.title,`skills[${i}].title`); loc3(s.line,`skills[${i}].line`); loc3(s.context,`skills[${i}].context`);
  });
  site.projects.filter(p=>p.featured).forEach(p=>{
    const k=`projects.${p.slug}`;
    if (!Array.isArray(p.stats) || p.stats.length !== 2) fail(`${k}.stats`,'featured projects need exactly 2 stats');
    p.stats.forEach((s,i)=>stat(s,`${k}.stats[${i}]`));
    if (!Array.isArray(p.features) || p.features.length !== 2) fail(`${k}.features`,'featured projects need exactly 2 features');
    p.features.forEach((f,i)=>{ icon(f?.icon,`${k}.features[${i}].icon`); loc3(f.label,`${k}.features[${i}].label`); });
  });
  for (const key of ['skillsHeading','seeStory','downloadCv']) for (const locale of locales) text(site.copy[locale][key],`copy.${locale}.${key}`);
  site.socials.forEach((link,i)=>{ text(link.label,`socials[${i}].label`); url(link.url,`socials[${i}].url`); });
  site.experience.forEach((item,i)=>{
    if(!site.companies[item.companyId]) fail(`experience[${i}].companyId`,'must match an ID in companies');
    for (const key of ['role','period','location']) text(item[key],`experience[${i}].${key}`);
    if(!Array.isArray(item.summary)||!item.summary.length) fail(`experience[${i}].summary`,'must be a list of translated summaries');
    item.summary.forEach((value,j)=>text(value,`experience[${i}].summary[${j}]`));
    if (item.highlights !== undefined) {
      if (!Array.isArray(item.highlights) || !item.highlights.length) fail(`experience[${i}].highlights`,'must be a non-empty list of translated highlights');
      item.highlights.forEach((highlight,j)=>{
        if (!Array.isArray(highlight) || !highlight.length) fail(`experience[${i}].highlights[${j}]`,`must be a list of translations in ${locales.join(', ')} order`);
        highlight.forEach((value,k)=>text(value,`experience[${i}].highlights[${j}][${k}]`));
      });
    }
    if (item.stack !== undefined) {
      if (!Array.isArray(item.stack) || !item.stack.length) fail(`experience[${i}].stack`,'must be a non-empty list of tools');
      item.stack.forEach((value,j)=>text(value,`experience[${i}].stack[${j}]`));
    }
    if (item.recommendation !== undefined) {
      const rec = item.recommendation;
      for (const key of ['author','title']) text(rec[key],`experience[${i}].recommendation.${key}`);
      if (typeof rec.letter !== 'string' || !rec.letter.startsWith('/assets/')) fail(`experience[${i}].recommendation.letter`,'must be a local /assets/ file');
      for (const key of ['quote','letterLabel']) {
        if (!Array.isArray(rec[key]) || !rec[key].length) fail(`experience[${i}].recommendation.${key}`,`must be a list of translations in ${locales.join(', ')} order`);
        else rec[key].forEach((value,k)=>text(value,`experience[${i}].recommendation.${key}[${k}]`));
      }
    }
  });
  return site;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { validate(JSON.parse(fs.readFileSync(new URL('../content/site.json',import.meta.url),'utf8'))); console.log('Content is valid.'); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
