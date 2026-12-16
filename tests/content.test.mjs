import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { root } from '../scripts/paths.mjs';
import { validate } from '../scripts/validate.mjs';
import { contrast } from '../scripts/contrast.mjs';

const original=JSON.parse(fs.readFileSync(path.join(root,'content/site.json'),'utf8'));
const dist=path.join(root,'dist/client');
const built=fs.existsSync(path.join(dist,'index.html'));

test('prerendered homepage carries content/site.json into HTML, and metadata',{skip:!built&&'run npm run build first'},()=>{
  const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
  const escaped=original.profile.name.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  assert.ok(html.includes(`>${escaped}</h1>`));
  assert.ok(html.includes(original.profile.email));
  assert.ok(html.includes(`<link rel="canonical" href="${original.meta.url}"`));
  // Translations ship in the app bundle; the prerender is English with no legacy runtime globals.
  assert.doesNotMatch(html,/window\.portfolioData|\/assets\/folio\/home\.js/);
  assert.ok(html.replace(/&#(39|x27);/g,"'").replace(/&amp;/g,'&').includes(original.copy.en.introOne.slice(0,40)),'English copy is prerendered');
  for (const project of original.projects) assert.ok(fs.existsSync(path.join(dist,'work',project.slug,'index.html')),`work page for ${project.slug}`);
  for (const article of original.articles) assert.equal(fs.existsSync(path.join(dist,'writing',article.slug)),!article.url,'only local articles get a page');
  assert.match(fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8'),new RegExp(original.meta.url.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'credits/'));
  assert.doesNotMatch(fs.readFileSync(path.join(dist,'404.html'),'utf8'),/type="module"/,'404 page ships without the app bundle');
});
test('homepage prerenders slides in order',{skip:!built&&'run npm run build first'},()=>{
  const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
  const ids=[...html.matchAll(/<section[^>]*>/g)].map(m=>m[0]).filter(tag=>/\bdata-slide\b/.test(tag)).map(tag=>tag.match(/\bid="([^"]+)"/)[1]);
  assert.deepEqual(ids,['intro','work-teazzi','work-maptrack','experience','side-projects','writing','contact']);
  const text=html.replace(/&#(39|x27);/g,"'").replace(/&amp;/g,'&');
  for (const item of original.experience) { assert.ok(text.includes(item.role),`role ${item.role}`); assert.ok(text.includes(item.period),`period ${item.period}`); }
  assert.ok(html.includes('href="/work/teazzi/"'));
  for (const project of original.projects.filter(p=>!p.featured)) assert.ok(html.includes(`id="work-${project.slug}"`),`side card anchor for ${project.slug}`);
});
test('prerender is light-only',{skip:!built&&'run npm run build first'},()=>{
  for (const file of ['index.html','work/teazzi/index.html','404.html']) {
    const html=fs.readFileSync(path.join(dist,file),'utf8');
    assert.doesNotMatch(html,/data-theme="dark"/,file);
    assert.doesNotMatch(html,/ds\.theme/,file);
    assert.match(html,/name="theme-color" content="#FAF6EF"/i,file);
  }
  const home=fs.readFileSync(path.join(dist,'index.html'),'utf8');
  assert.equal((home.match(/name="theme-color"/g)||[]).length,1);
});

test('unsafe URLs, duplicate slugs, missing translations, and invalid dates have actionable errors',()=>{
  for (const [mutate,pattern] of [
    [s=>s.socials[0].url='javascript:alert(1)',/socials\[0\].url/],
    [s=>s.projects[1].slug=s.projects[0].slug,/must be unique/],
    [s=>s.articles[0].slug='../escape',/slug/],
    [s=>s.articles[0].date='2026-02-30',/real YYYY-MM-DD/],
    [s=>s.articles[0].url='http://medium.com/@someone/post',/articles\[0\].url/],
    [s=>{delete s.articles[0].url; delete s.articles[0].body;},/articles\[0\].body/],
    [s=>s.experience[0].highlights=[[]],/experience\[0\].highlights\[0\]/],
    [s=>delete s.copy.id.introOne,/copy.id.introOne/],
    [s=>s.articles=[],/at least one article/],
    [s=>s.profile.timezone='Moon/Sea',/IANA timezone/],
    [s=>s.projects[0].diagram={nodes:[{id:'a',label:'A',tone:'accent'}],edges:[['a','zz']]},/diagram.edges/],
    [s=>s.projects[0].diagram={nodes:[{id:'a',label:'A',tone:'accent'},{id:'b',label:'B',tone:'ink'}],edges:[['a','b'],['b','a']]},/diagram.edges/],
    [s=>s.projects[0].palette={accent:'blue'},/palette.accent/],
    [s=>s.projects[0].oneLiner=[],/oneLiner/],
  ]) {
    const site=structuredClone(original); mutate(site);
    assert.throws(()=>validate(site),pattern);
  }
});

test('featured projects are Teazzi then MapTrack',()=>{
  assert.deepEqual(original.projects.filter(p=>p.featured).map(p=>p.slug),['teazzi','maptrack']);
});
test('Teazzi copy never claims BCA and says QRIS checkout',()=>{
  const teazzi=original.projects.find(p=>p.slug==='teazzi');
  assert.doesNotMatch(JSON.stringify(teazzi),/BCA/i);
  assert.match(JSON.stringify(teazzi),/QRIS checkout/);
  assert.doesNotMatch(JSON.stringify(original.experience[0]),/BCA/i);
  for (const locale of Object.keys(original.copy)) assert.doesNotMatch(original.copy[locale].introTwo,/BCA/i);
});
test('validate accepts English-only localized arrays',()=>{
  const site=structuredClone(original);
  Object.assign(site.projects[0],{oneLiner:['Hi'],problem:['P'],built:[{title:['T'],items:[['I']]}]});
  assert.doesNotThrow(()=>validate(site));
});

test('Teazzi detail is prerendered with sections and diagram',{skip:!built&&'run npm run build first'},()=>{
  const teazzi=original.projects.find(p=>p.slug==='teazzi');
  const html=fs.readFileSync(path.join(dist,'work/teazzi/index.html'),'utf8');
  assert.match(html,/Teazzi/);
  assert.match(html,/QRIS checkout/);
  for (const g of teazzi.built) assert.ok(html.includes(g.title[0]),g.title[0]);
  assert.match(html,/role="img"/);
  assert.match(html,/style="[^"]*#203D96/);
  assert.match(html,/data-work-hero="teazzi"/);
  assert.match(html,/href="\/#work-teazzi"/);
  const map=fs.readFileSync(path.join(dist,'work/maptrack/index.html'),'utf8');
  assert.doesNotMatch(map,/role="img"/);
});

test('every project accent meets WCAG AA contrast on the page background',()=>{
  for (const project of original.projects) if (project.palette) assert.ok(contrast(project.palette.accent,'#FAF6EF')>=4.5,`${project.slug} accent ${project.palette.accent} is ${contrast(project.palette.accent,'#FAF6EF').toFixed(2)}:1`);
});
test('featured accents pass AA against cream',()=>{
  for (const project of original.projects.filter(p=>p.featured)) assert.ok(contrast(project.palette.accent,'#F4EDE1')>=4.5,`${project.slug} accent ${project.palette.accent} is ${contrast(project.palette.accent,'#F4EDE1').toFixed(2)}:1 on cream`);
  // Card colors from theme.css. Contact is #E2552F darkened (same hue) to pass AA.
  assert.ok(contrast('#E3B75A','#231F20')>=4.5,'experience card');
  assert.ok(contrast('#F2C9B8','#231F20')>=4.5,'writing card');
  assert.ok(contrast('#B94225','#F4EDE1')>=4.5,'contact card');
  assert.ok(contrast('#231F20','#F4EDE1')>=4.5,'side card');
  const css=fs.readFileSync(path.join(root,'src/styles/theme.css'),'utf8');
  for (const hex of ['#E3B75A','#F2C9B8','#B94225','#16130F']) assert.ok(css.includes(hex),`theme.css uses ${hex}`);
});
