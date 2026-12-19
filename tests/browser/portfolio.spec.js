import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Paged deck shows one section at a time; a hash change opens it (and scrolls to it when paging is off).
const openSection=async(page,id)=>{
  await page.evaluate(i=>{ location.hash='#'+i; },id);
  await page.locator('#'+id).scrollIntoViewIfNeeded();
  await expect(page.locator(`#${id} h2, #${id} h1`).first()).toBeVisible();
  // Paged: wait for the transition to settle (focus moves to the title) before the next move.
  await expect.poll(()=>page.evaluate(i=>!document.querySelector('[data-deck="paged"]')||document.activeElement?.id===document.getElementById(i).getAttribute('aria-labelledby'),id)).toBe(true);
};

const slideIds=['intro','skills','work-brewly','work-maptrack','work-happy5','experience','side-projects','writing','contact'];

test('portfolio renders slides, changes language, opens a cover and follows project links',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{ if(message.type()==='error') errors.push(message.text()); });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Ashandi Leonadi');
  expect(await page.locator('[data-slide]').evaluateAll(nodes=>nodes.map(n=>n.id))).toEqual(slideIds);
  await expect(page.locator('.timeline-item')).toHaveCount(5);
  await expect(page.locator('#side-projects .side-card')).toHaveCount(3);
  await expect(page.locator('#book-lineup article')).toHaveCount(3);
  // The flow diagram lives on the detail page only (colorful-card spec).
  await expect(page.locator('#work-brewly svg.flow-diagram')).toHaveCount(0);
  await expect(page.locator('#work-maptrack svg.flow-diagram')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.locator('#language-toggle').click();
  await page.locator('[data-locale="id"]').click();
  await expect(page.locator('#work-maptrack .slide-oneliner')).toContainText('Membantu tim lapangan');
  await page.locator('#language-toggle').click();
  await page.locator('[data-locale="en"]').click();
  await expect(page.locator('#work-maptrack .slide-oneliner')).toContainText('Helping field teams');
  await expect(page.getByRole('button',{name:/theme/i})).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-theme',/.*/);
  await openSection(page,'writing');
  const book=page.locator('#book-lineup button').first();
  await book.click();
  await expect(page.locator('#book-dialog')).toBeVisible();
  await expect(page.locator('#dialog-title')).toContainText('useSyncExternalStore');
  await page.locator('#book-close').click();
  await expect(page.locator('#book-dialog')).not.toBeVisible();
  await expect(book).toBeFocused();
  await openSection(page,'contact');
  await openSection(page,'work-brewly');
  await page.locator('#work-brewly a[data-zoom-source="brewly"]').click();
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
  await expect(page.locator('h1')).toHaveText('Brewly');
  expect(errors).toEqual([]);
});

test('maptrack detail shows before/after under each feature story',async({page})=>{
  await page.goto('/work/maptrack/');
  await expect(page.locator('#sso .ba')).toBeVisible();
  await expect(page.locator('#joining .ba')).toHaveCount(0);
  await expect(page.locator('.ba').first()).toHaveAttribute('aria-hidden','true');
  await expect(page.locator('#map .story-section-visual')).toHaveCount(0);
  await page.setViewportSize({width:390,height:844});
  const before=await page.locator('#sso .ba-before').boundingBox();
  const after=await page.locator('#sso .ba-after').boundingBox();
  expect(after.y).toBeGreaterThan(before.y+before.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('a side project hash lands on its card',async({page})=>{
  await page.goto('/#work-shopbot-assistant');
  await expect(page.locator('#work-shopbot-assistant')).toBeInViewport();
  await expect(page.locator('#work-shopbot-assistant')).toHaveAttribute('href','/work/shopbot-assistant/');
});

test('readable HTML and local navigation survive disabled JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto(baseURL+'/');
  await expect(page.locator('h1')).toBeVisible();
  for (const id of slideIds) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await expect(page.locator('#work-brewly')).toContainText('View detail');
  await expect(page.locator('#shelf-fallback a').first()).toBeVisible();
  await page.locator('#work-brewly a[data-zoom-source="brewly"]').click();
  await expect(page.locator('h1')).toHaveText('Brewly');
  await context.close();
});

test('detail page tells the story in sections', async ({ page }) => {
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  const stories = slug => site.projects.find(p => p.slug === slug).stories;
  const brewly = stories('brewly');
  await page.goto('/work/brewly/');
  const sections = page.locator('.story-section');
  await expect(sections).toHaveCount(brewly.length);
  for (let i = 0; i < brewly.length; i++) {
    await expect(sections.nth(i)).toHaveAttribute('id', brewly[i].id);
    await expect(sections.nth(i).locator('h2')).toHaveText(brewly[i].title[0]);
    await expect(sections.nth(i).locator('.story-section-visual')).toHaveCount(brewly[i].visual && !brewly[i].illustration ? 1 : 0);
  }
  await expect(page.locator('h2', { hasText: /^Problem$/ })).toHaveCount(0);
  const after = await page.evaluate(() => {
    const last = [...document.querySelectorAll('.story-section')].at(-1);
    const follows = el => el && !!(last.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { diagram: follows(document.querySelector('svg.flow-diagram')), stack: follows(document.querySelector('.work-stack')) };
  });
  expect(after).toEqual({ diagram: null, stack: true }); // illustrated stories replace the diagram

  await page.goto('/#work-brewly');
  await page.locator('#work-brewly .story-open').click();
  for (let i = 0; i < 2; i++) await page.locator('dialog.story-dialog[open] .story-dialog-next').click();
  await page.locator('dialog.story-dialog[open] .story-dialog-more').click();
  await expect(page).toHaveURL(new RegExp(`/work/brewly/#${brewly[2].id}$`));
  await expect(page.locator(`#${brewly[2].id}`)).toBeInViewport();

  const maptrack = stories('maptrack');
  const lastId = maptrack.at(-1).id;
  await page.goto(`/work/maptrack/#${lastId}`);
  await expect(page.locator(`#${lastId}`)).toBeInViewport();
});
