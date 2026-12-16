import { test, expect } from '@playwright/test';

const slideIds=['intro','work-teazzi','work-maptrack','experience','side-projects','writing','contact'];

test('portfolio renders slides, changes language, opens a cover and follows project links',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{ if(message.type()==='error') errors.push(message.text()); });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Ashandi Leonadi');
  expect(await page.locator('[data-slide]').evaluateAll(nodes=>nodes.map(n=>n.id))).toEqual(slideIds);
  await expect(page.locator('.timeline-item')).toHaveCount(5);
  await expect(page.locator('#side-projects .side-card')).toHaveCount(3);
  await expect(page.locator('#book-lineup article')).toHaveCount(1);
  await expect(page.locator('#work-teazzi svg.flow-diagram')).toHaveCount(1);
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
  const book=page.locator('#book-lineup button').first();
  await book.scrollIntoViewIfNeeded();
  await book.click();
  await expect(page.locator('#book-dialog')).toBeVisible();
  await expect(page.locator('#dialog-title')).toContainText('useSyncExternalStore');
  await page.locator('#book-close').click();
  await expect(page.locator('#book-dialog')).not.toBeVisible();
  await expect(book).toBeFocused();
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('#contact h2')).toBeVisible();
  await page.locator('#work-teazzi a[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('h1')).toHaveText('Teazzi');
  expect(errors).toEqual([]);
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
  await expect(page.locator('#work-teazzi')).toContainText('View detail');
  await expect(page.locator('#shelf-fallback a').first()).toBeVisible();
  await page.locator('#work-teazzi a[data-zoom-source="teazzi"]').click();
  await expect(page.locator('h1')).toHaveText('Teazzi');
  await context.close();
});
