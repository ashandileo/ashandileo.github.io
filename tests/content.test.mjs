import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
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
  assert.deepEqual(ids,['intro','skills','work-brewly','work-maptrack','work-happy5','experience','side-projects','writing','contact']);
  const text=html.replace(/&#(39|x27);/g,"'").replace(/&amp;/g,'&');
  for (const item of original.experience) { assert.ok(text.includes(item.role),`role ${item.role}`); assert.ok(text.includes(item.period),`period ${item.period}`); }
  assert.ok(html.includes('href="/work/brewly/"'));
  for (const project of original.projects.filter(p=>!p.featured)) assert.ok(html.includes(`id="work-${project.slug}"`),`side card anchor for ${project.slug}`);
});
test('prerender is light-only',{skip:!built&&'run npm run build first'},()=>{
  for (const file of ['index.html','work/brewly/index.html','404.html']) {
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
    [s=>{s.projects[0].stories.forEach(st=>delete st.visual); s.projects[0].diagram={nodes:[{id:'a',label:'A',tone:'accent',preview:false}],edges:[['a','zz']]};},/diagram.edges/],
    [s=>{s.projects[0].stories.forEach(st=>delete st.visual); s.projects[0].diagram={nodes:[{id:'a',label:'A',tone:'accent',preview:false},{id:'b',label:'B',tone:'ink',preview:false}],edges:[['a','b'],['b','a']]};},/diagram.edges/],
    [s=>s.projects.find(p=>p.diagram).diagram.nodes[0].screen='tv',/diagram\.nodes\[0\]\.screen/],
    [s=>delete s.projects.find(p=>p.diagram).diagram.nodes[0].caption,/diagram\.nodes\[0\]\.caption/],
    [s=>s.projects.find(p=>p.diagram).diagram.nodes[0].stack=[1],/diagram\.nodes\[0\]\.stack/],
    [s=>s.projects.find(p=>p.diagram).diagram.nodes[0].preview=true,/diagram\.nodes\[0\]\.preview/],
    [s=>{const p=s.projects.find(p=>p.diagram?.nodes.some(n=>n.preview===false)); p.stories.find(st=>st.visual).visual=p.diagram.nodes.find(n=>n.preview===false).id;},/stories\[\d+\]\.visual/],
    [s=>s.projects[0].palette={accent:'blue'},/palette.accent/],
    [s=>s.projects[0].oneLiner=[],/oneLiner/],
    [s=>s.projects[0].stories=[],/stories/],
    [s=>s.projects[0].stories=[{id:'a',title:['x']}],/stories\[0\]\.body/],
    [s=>s.projects[0].stories=[{id:'a',title:['x'],body:['y']}],/stories\[0\]\.long/],
    [s=>s.projects[0].stories=[{id:'Bad Id',title:['x'],body:['y'],long:[['z']]}],/stories\[0\]\.id/],
    [s=>s.projects[0].stories=[{id:'a',title:['x'],body:['y'],long:[['z']]},{id:'a',title:['x'],body:['y'],long:[['z']]}],/stories\[1\]\.id/],
    [s=>s.projects[0].stories=[{id:'a',title:['x'],body:['y'],long:[['z']],visual:'nope'}],/stories\[0\]\.visual/],
    [s=>s.projects[0].stories=[{id:'a',title:['x'],body:['y'],long:[['z']],icon:5}],/stories\[0\]\.icon/],
    [s=>s.projects[0].slideTitle='',/slideTitle/],
  ]) {
    const site=structuredClone(original); mutate(site);
    assert.throws(()=>validate(site),pattern);
  }
});

test('featured projects tell their story',()=>{
  for (const slug of ['brewly','maptrack','happy5']) {
    const stories=original.projects.find(p=>p.slug===slug).stories;
    assert.ok(stories?.length>=4,`${slug} stories`);
    for (const st of stories) assert.ok(st.id&&st.body&&st.long?.length,`${slug} story ${st.id} has id, body, long`);
  }
  assert.equal(original.projects.find(p=>p.slug==='brewly').slideTitle,'Zero One Group');
});
test('featured projects are Brewly, MapTrack then Happy5',()=>{
  assert.deepEqual(original.projects.filter(p=>p.featured).map(p=>p.slug),['brewly','maptrack','happy5']);
});
test('Brewly copy never claims BCA and says QRIS checkout',()=>{
  const brewly=original.projects.find(p=>p.slug==='brewly');
  assert.doesNotMatch(JSON.stringify(brewly),/BCA/i);
  assert.match(JSON.stringify(brewly),/QRIS checkout/);
  assert.doesNotMatch(JSON.stringify(original.experience[0]),/BCA/i);
  for (const locale of Object.keys(original.copy)) assert.doesNotMatch(original.copy[locale].introTwo,/BCA/i);
});
test('validate accepts English-only localized arrays',()=>{
  const site=structuredClone(original);
  Object.assign(site.projects[0],{oneLiner:['Hi'],problem:['P'],built:[{title:['T'],items:[['I']]}]});
  assert.doesNotThrow(()=>validate(site));
});

test('Brewly detail is prerendered with sections',{skip:!built&&'run npm run build first'},()=>{
  const brewly=original.projects.find(p=>p.slug==='brewly');
  const html=fs.readFileSync(path.join(dist,'work/brewly/index.html'),'utf8');
  assert.match(html,/Brewly/);
  assert.match(html,/QRIS checkout/);
  for (const st of brewly.stories) assert.ok(html.includes(`id="${st.id}"`),st.id);
  assert.doesNotMatch(html,/class="flow-diagram"/); // illustrated stories replace it
  assert.match(html,/style="[^"]*#203D96/);
  assert.match(html,/data-work-hero="brewly"/);
  assert.match(html,/href="\/#work-brewly"/);
  const map=fs.readFileSync(path.join(dist,'work/maptrack/index.html'),'utf8');
  assert.doesNotMatch(map,/class="flow-diagram"/); // illustrated stories replace it
});

const oldNames=/teazzi|sampoerna/i;
const binary=/\.(pdf|png|jpe?g|webp|gif|avif|woff2?|ico)$/i;
/** Every text file under the given directories, skipping binaries. */
const textFiles=dirs=>dirs.flatMap(dir=>fs.existsSync(dir)?fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()&&!binary.test(e.name)).map(e=>path.join(e.parentPath,e.name)):[]);
const withOldNames=files=>files.filter(file=>oldNames.test(fs.readFileSync(file,'utf8'))).map(file=>path.relative(root,file));

test('no old client names in source',()=>{
  assert.deepEqual(withOldNames(textFiles(['content','src','scripts','public','output'].map(d=>path.join(root,d)))),[]);
});
test('no old client names in the built site',{skip:!built&&'run npm run build first'},()=>{
  assert.deepEqual(withOldNames(textFiles([dist])),[]);
});
const cvPdf=path.join(root,'public/assets/documents/Ashandi_Leonadi_CV_2026.pdf');
const hasPdftotext=(()=>{ try { execFileSync('pdftotext',['-v'],{stdio:'ignore'}); return true; } catch { return false; } })();
test('CV PDF never names the old client',{skip:!hasPdftotext&&'pdftotext not installed'},()=>{
  const text=execFileSync('pdftotext',[cvPdf,'-'],{encoding:'utf8'});
  assert.doesNotMatch(text,oldNames);
  assert.match(text,/Brewly/);
});
test('Brewly says its name is a stand-in',{skip:!built&&'run npm run build first'},()=>{
  assert.match(fs.readFileSync(path.join(dist,'work/brewly/index.html'),'utf8'),/Client name changed for confidentiality\./);
});

test('every project accent meets WCAG AA contrast on the page background',()=>{
  for (const project of original.projects) if (project.palette) assert.ok(contrast(project.palette.accent,'#FAF6EF')>=4.5,`${project.slug} accent ${project.palette.accent} is ${contrast(project.palette.accent,'#FAF6EF').toFixed(2)}:1`);
});
test('featured accents pass AA against cream',()=>{
  for (const project of original.projects.filter(p=>p.featured)) {
    assert.ok(project.palette?.accent,`featured project ${project.slug} needs palette.accent for its card color`);
    assert.ok(contrast(project.palette.accent,'#F4EDE1')>=4.5,`${project.slug} accent ${project.palette.accent} is ${contrast(project.palette.accent,'#F4EDE1').toFixed(2)}:1 on cream`);
  }
  // Card colors from theme.css. Contact is #E2552F darkened (same hue) to pass AA.
  assert.ok(contrast('#3E2F5B','#F4EDE1')>=4.5,'experience card');
  assert.ok(contrast('#F2C9B8','#231F20')>=4.5,'writing card');
  assert.ok(contrast('#B94225','#F4EDE1')>=4.5,'contact card');
  assert.ok(contrast('#231F20','#F4EDE1')>=4.5,'side card');
  const css=fs.readFileSync(path.join(root,'src/styles/theme.css'),'utf8');
  for (const hex of ['#3E2F5B','#F2C9B8','#B94225','#16130F']) assert.ok(css.includes(hex),`theme.css uses ${hex}`);
});

// Mirrors theme.css: color-mix(in srgb, ink P%, card) is per-channel interpolation of sRGB values.
const mix=(ink,card,p)=>{const ch=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const [a,b]=[ch(ink),ch(card)];return '#'+a.map((v,i)=>Math.round(v*p+b[i]*(1-p)).toString(16).padStart(2,'0')).join('');};
test('secondary text and chips pass AA on every card',()=>{
  const css=fs.readFileSync(path.join(root,'src/styles/theme.css'),'utf8');
  const defaultMix=Number(css.match(/\.slide\[data-card\] \{[^}]*--muted-mix: (\d+)%/)[1])/100;
  const contactMix=Number(css.match(/\[data-card="contact"\] \{[^}]*--muted-mix: (\d+)%/)[1])/100;
  const cards=[['intro','#F4EDE1','#231F20',defaultMix],['experience','#3E2F5B','#F4EDE1',defaultMix],['side','#231F20','#F4EDE1',defaultMix],['writing','#F2C9B8','#231F20',defaultMix],['contact','#B94225','#F4EDE1',contactMix]];
  for (const project of original.projects.filter(p=>p.featured)) {
    if (!project.palette) { assert.fail(`featured project ${project.slug} has no palette; its card color is undefined`); continue; }
    cards.push([project.slug,project.palette.accent,'#F4EDE1',defaultMix]);
  }
  for (const [name,card,ink,p] of cards) {
    const muted=contrast(mix(ink,card,p),card);
    assert.ok(muted>=4.5,`${name} muted text is ${muted.toFixed(2)}:1`);
    // Chips are outlined: text is card-ink directly on the card.
    assert.ok(contrast(ink,card)>=4.5,`${name} chip text is ${contrast(ink,card).toFixed(2)}:1`);
  }
  assert.match(css,/\.slide\[data-card\] \.chips li \{ background: transparent;/,'chips are outlined, not tinted');
});
test('introNowBadge exists in en and id',()=>{
  for (const locale of ['en','id']) assert.ok(original.copy[locale].introNowBadge?.trim(),`copy.${locale}.introNowBadge`);
});
test('mockup registry covers known slugs only, so unknown slugs fall back to single column',()=>{
  const src=fs.readFileSync(path.join(root,'src/components/slides/mockups/index.ts'),'utf8');
  const body=src.match(/const registry[^{]*\{([^}]*)\}/)[1];
  const keys=[...body.matchAll(/^\s*'?([\w-]+)'?\s*:/gm)].map(m=>m[1]);
  assert.deepEqual(keys.sort(),['hospital-hse-monitoring','shopbot-assistant','stoqu-inamawangi']);
  assert.match(src,/mockupFor = \(slug: string\): ComponentType \| undefined => registry\[slug\]/,'lookup returns undefined for unregistered slugs');
  const registry=Object.fromEntries(keys.map(k=>[k,true]));
  assert.equal(registry['unknown-slug'],undefined);
  for (const key of keys) assert.ok(original.projects.some(p=>p.slug===key),`${key} is a project slug`);
});

const isLoc = v => Array.isArray(v) && v.length === 2 && v.every(s => typeof s === 'string' && s.trim());
test('no placeholder dots remain',()=>{
  assert.doesNotMatch(fs.readFileSync(path.join(root,'content/site.json'),'utf8'),/\.{3,}/);
});
test('stats, skills and project tiles are complete',()=>{
  assert.equal(original.stats?.length,1);
  for (const s of original.stats) { assert.ok(s.value); assert.ok(isLoc(s.label)); }
  assert.deepEqual(original.skills?.map(s=>s.id),['orders','operations','field','form-builder']);
  for (const s of original.skills) { assert.ok(isLoc(s.title)); assert.ok(isLoc(s.line)); assert.ok(isLoc(s.context)); }
  for (const p of original.projects.filter(p=>p.featured)) {
    assert.equal(p.stats?.length,2,p.slug); assert.equal(p.features?.length,2,p.slug);
    for (const s of p.stats) assert.ok(isLoc(s.label));
    for (const f of p.features) { assert.match(f.icon,/^(pos|qris|form|offline|laptop)$/); assert.ok(isLoc(f.label)); }
  }
  for (const k of ['skillsHeading','seeStory','downloadCv']) for (const l of ['en','id']) assert.ok(original.copy[l][k],`copy.${l}.${k}`);
});
test('validator rejects a missing id skill line',()=>{
  const clone=structuredClone(original); clone.skills[0].line=['a'];
  assert.throws(()=>validate(clone),/skills\[0\]\.line/);
});
test('articles: at least three',()=>{ assert.ok(original.articles.length>=3); });
test('prerendered homepage lists every article',{skip:!built&&'run npm run build first'},()=>{
  const text=fs.readFileSync(path.join(dist,'index.html'),'utf8').replace(/&#(39|x27);/g,"'").replace(/&amp;/g,'&');
  for (const a of original.articles) assert.ok(text.includes(a.title),a.title);
});
test('every English copy key is translated in id',()=>{
  for (const l of ['id']) for (const k of Object.keys(original.copy.en)) assert.ok(original.copy[l][k],`copy.${l}.${k}`);
});
test('MapTrack feature stories have impact copy and illustrations',()=>{
  const mt=original.projects.find(p=>p.slug==='maptrack');
  for (const s of mt.stories) {
    if (s.id==='joining') { assert.equal(s.illustration,undefined); continue; }
    assert.equal(s.illustration,s.id,s.id);
    assert.ok(s.long.length>=3,`${s.id} long`);
    for (const p of s.long) assert.ok(isLoc(p),`${s.id} paragraph`);
  }
  assert.doesNotMatch(JSON.stringify(mt.stories),/\d+\s*(%|x\b| hours)/);
});
test('every MapTrack illustration id is in the registry',()=>{
  const registry=fs.readFileSync(path.join(root,'src/components/slides/illustrations/index.ts'),'utf8');
  const mt=original.projects.find(p=>p.slug==='maptrack');
  for (const s of mt.stories.filter(s=>s.illustration)) assert.match(registry,new RegExp(`^\\s*['"]?${s.illustration}['"]?\\s*:`,'m'),s.illustration);
});
test('MapTrack detail page prerenders six before/after illustrations',{skip:!built&&'run npm run build first'},()=>{
  const html=fs.readFileSync(path.join(dist,'work/maptrack/index.html'),'utf8');
  assert.equal(html.match(/class="ba"/g)?.length,6);
});
test('Brewly feature stories have impact copy and registered illustrations',()=>{
  const br=original.projects.find(p=>p.slug==='brewly');
  const registry=fs.readFileSync(path.join(root,'src/components/slides/illustrations/index.ts'),'utf8');
  const featured=br.stories.filter(s=>!['joining','impact'].includes(s.id));
  assert.deepEqual(featured.map(s=>s.id),['backoffice','vouchers','moka-refund','live-orders','security']);
  for (const s of featured) {
    assert.equal(s.illustration,s.id,s.id);
    assert.ok(s.long.length>=3,`${s.id} long`);
    for (const p of s.long) assert.ok(isLoc(p),`${s.id} paragraph`);
    assert.match(registry,new RegExp(`^\\s*['"]?${s.illustration}['"]?\\s*:`,'m'),s.illustration);
  }
  for (const id of ['joining','impact']) assert.equal(br.stories.find(s=>s.id===id).illustration,undefined,id);
});
test('Brewly detail page prerenders five illustrations',{skip:!built&&'run npm run build first'},()=>{
  const html=fs.readFileSync(path.join(dist,'work/brewly/index.html'),'utf8');
  assert.equal(html.match(/class="ba( ba-single)?"/g)?.length,5);
});
test('Happy5 feature stories have impact copy and registered illustrations',()=>{
  const h5=original.projects.find(p=>p.slug==='happy5');
  const registry=fs.readFileSync(path.join(root,'src/components/slides/illustrations/index.ts'),'utf8');
  for (const s of h5.stories) {
    if (s.id==='joining') { assert.equal(s.illustration,undefined); continue; }
    assert.equal(s.illustration,s.id,s.id);
    assert.ok(s.long.length>=3,`${s.id} long`);
    assert.match(registry,new RegExp(`^\\s*['"]?${s.illustration}['"]?\\s*:`,'m'),s.illustration);
  }
});
test('Happy5 detail page prerenders seven illustrations',{skip:!built&&'run npm run build first'},()=>{
  const html=fs.readFileSync(path.join(dist,'work/happy5/index.html'),'utf8');
  assert.equal(html.match(/class="ba( ba-single)?"/g)?.length,7);
});
