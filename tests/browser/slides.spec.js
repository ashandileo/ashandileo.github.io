import { test, expect } from '@playwright/test';

const active = page => page.locator('[data-slide][data-active]');
const activeId = page => page.evaluate(() => document.querySelector('[data-slide][data-active]')?.id ?? null);
const sectionIds = page => page.evaluate(() => [...document.querySelectorAll('[data-slide]')].map(s => s.id));
const skipReduced = testInfo => test.skip(testInfo.project.name === 'reduced-motion', 'Paged mode is off under reduced motion');

test('deck pages on wheel', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  await expect(page.locator('[data-deck="paged"]')).toHaveCount(1);
  await expect(active(page)).toHaveAttribute('id', 'intro');
  const ids = await sectionIds(page);
  await page.mouse.move(100, 100);
  await page.mouse.wheel(0, 200);
  await expect(active(page)).toHaveAttribute('id', ids[1]);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('wheel burst moves one section', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  await expect(active(page)).toHaveAttribute('id', 'intro');
  const ids = await sectionIds(page);
  await page.mouse.move(100, 100);
  for (let i = 0; i < 20; i++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(1500);
  expect(await activeId(page)).toBe(ids[1]);
});

test('keyboard moves through slides', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  await expect(active(page)).toHaveAttribute('id', 'intro');
  const ids = await sectionIds(page);
  await page.keyboard.press('PageDown');
  await expect(active(page)).toHaveAttribute('id', ids[1]);
  await page.waitForTimeout(900);
  await page.keyboard.press('ArrowDown');
  await expect(active(page)).toHaveAttribute('id', ids[2]);
  await page.waitForTimeout(900);
  await page.keyboard.press('Space');
  await expect(active(page)).toHaveAttribute('id', ids[3]);
  await page.waitForTimeout(900);
  await page.keyboard.press('ArrowUp');
  await expect(active(page)).toHaveAttribute('id', ids[2]);
  await page.goto('/#intro');
  await expect(active(page)).toHaveAttribute('id', 'intro');
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(900);
  expect(await activeId(page)).toBe('intro');
  await page.goto('/#contact');
  await expect(active(page)).toHaveAttribute('id', 'contact');
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(900);
  expect(await activeId(page)).toBe('contact');
});

test('inactive sections are inert', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  await expect(active(page)).toHaveAttribute('id', 'intro');
  const inertOthers = () => page.evaluate(() =>
    [...document.querySelectorAll('[data-slide]:not([data-active])')].every(s => s.hasAttribute('inert') && s.getAttribute('aria-hidden') === 'true'));
  expect(await inertOthers()).toBe(true);
  await page.keyboard.press('PageDown');
  await expect.poll(() => activeId(page)).not.toBe('intro');
  await expect.poll(() => page.evaluate(() => {
    const el = document.activeElement;
    const sec = document.querySelector('[data-slide][data-active]');
    return !!el && el.id === sec.getAttribute('aria-labelledby');
  })).toBe(true);
  expect(await inertOthers()).toBe(true);
});

test('hash opens containing section', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/#work-teazzi');
  await expect(active(page)).toHaveAttribute('id', 'work-teazzi');
  const sideId = await (async () => {
    await page.goto('/');
    return page.locator('#side-projects a.side-card').first().getAttribute('id');
  })();
  await page.goto('/#' + sideId);
  await expect(active(page)).toHaveAttribute('id', 'side-projects');
});

test('open dialog blocks paging', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/#writing');
  await expect(active(page)).toHaveAttribute('id', 'writing');
  const book = page.locator('#book-lineup button').first();
  await book.click();
  await expect(page.locator('#book-dialog')).toBeVisible();
  await page.mouse.move(200, 200);
  await page.mouse.wheel(0, 200);
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(1200);
  expect(await activeId(page)).toBe('writing');
});

test('back from detail returns to section', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/#work-teazzi');
  await expect(active(page)).toHaveAttribute('id', 'work-teazzi');
  await page.locator('[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await page.goBack();
  await expect(active(page)).toHaveAttribute('id', 'work-teazzi');
});

test('reduced motion disables deck motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-deck="paged"]')).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('#contact')).toBeInViewport();
  const targets = page.locator('.slide-inner, .project-card');
  const n = await targets.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const s = await targets.nth(i).evaluate(el => { const c = getComputedStyle(el); return [c.opacity, c.transform]; });
    expect(s).toEqual(['1', 'none']);
  }
});

test('with paging on, a mid-deck slide title is fully visible once opened', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/#work-teazzi');
  await expect(active(page)).toHaveAttribute('id', 'work-teazzi');
  const title = page.locator('#work-teazzi h2');
  await expect(title).toBeVisible();
  await expect.poll(() => title.evaluate(el => getComputedStyle(el.closest('.slide-inner, .project-card')).opacity)).toBe('1');
});

const inViewport = (page, id) => page.evaluate(i => {
  const r = document.getElementById(i).getBoundingClientRect();
  return r.top < innerHeight && r.bottom > 0;
}, id);

test('clicking a project slide zooms into its detail', async ({ page }) => {
  await page.goto('/#work-teazzi');
  await page.locator('[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
  await expect(page.locator('.zoom-overlay')).toHaveCount(0);
});

test('back returns to the same slide', async ({ page }) => {
  await page.goto('/#work-teazzi');
  await page.locator('[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/#work-teazzi$/);
  await expect.poll(() => inViewport(page, 'work-teazzi')).toBeTruthy();
});

test('reduced motion navigates without overlay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work-teazzi');
  await page.evaluate(() => {
    window.__overlaySeen = false;
    new MutationObserver(() => { if (document.querySelector('.zoom-overlay')) window.__overlaySeen = true; })
      .observe(document.body, { childList: true, subtree: true });
  });
  await page.locator('[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('.zoom-overlay')).toHaveCount(0);
  expect(await page.evaluate(() => window.__overlaySeen)).toBe(false);
});

test('cmd-click keeps native behaviour', async ({ page }) => {
  await page.goto('/#work-teazzi');
  const url = page.url();
  await page.locator('[data-zoom-source="teazzi"]').click({ modifiers: ['ControlOrMeta'] });
  await page.waitForTimeout(700);
  expect(page.url()).toBe(url);
  await expect(page.locator('.zoom-overlay')).toHaveCount(0);
});

test('side project detail has a focus target and one back link to its card', async ({ page }) => {
  await page.goto('/work/shopbot-assistant/');
  await expect(page.locator('#work-title')).toBeFocused();
  const back = page.locator('main a', { hasText: 'Back to portfolio' });
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute('href', '/#work-shopbot-assistant');
});

test('case study has a single back link to its slide', async ({ page }) => {
  await page.goto('/work/teazzi/');
  const back = page.locator('main a', { hasText: 'Back to portfolio' });
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute('href', '/#work-teazzi');
});

test('keyboard-only visitor opens a detail and lands on its title', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Tab navigation is a keyboard scenario');
  await page.goto('/#work-teazzi');
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute('data-zoom-source'));
  let found = false;
  for (let i = 0; i < 60 && !found; i++) {
    await page.keyboard.press('Tab');
    found = (await focused()) === 'teazzi';
  }
  expect(found).toBeTruthy();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
});

test('double click opens one overlay and one navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'reduced-motion', 'No overlay under reduced motion');
  await page.goto('/#work-teazzi');
  await page.evaluate(() => {
    window.__overlays = new Set();
    new MutationObserver(records => {
      for (const r of records) r.addedNodes.forEach(n => { if (n.classList?.contains('zoom-overlay')) window.__overlays.add(n); });
    }).observe(document.body, { childList: true, subtree: true });
  });
  const card = page.locator('[data-zoom-source="teazzi"]');
  await card.dblclick();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__overlays.size)).toBe(1);
});

test.describe('phone layout', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('phone layout: slides fit and detail scrolls', async ({ page }) => {
    await page.goto('/');
    const slides = page.locator('[data-slide]');
    const n = await slides.count();
    for (let i = 0; i < n; i++) {
      const box = await slides.nth(i).locator('h1, h2').first().boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.goto('/work/teazzi/');
    await expect(page.locator('#work-title')).toBeFocused();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('.work-stack li').last()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('flow diagram stays readable on a phone', async ({ page }) => {
    await page.goto('/work/teazzi/');
    const svg = page.locator('.flow-diagram');
    await svg.scrollIntoViewIfNeeded();
    const fontPx = await svg.evaluate(el => el.querySelector('text').getBoundingClientRect().height);
    expect(fontPx).toBeGreaterThanOrEqual(14); // 13px label at roughly full scale
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test('other pages use the light theme', async ({ page }) => {
  for (const path of ['/writing/', '/credits/', '/does-not-exist']) {
    await page.goto(path);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), path).toBe('rgb(250, 246, 239)');
  }
});

test('slide chrome is translated', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'id-ID' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#work-teazzi .slide-more')).toHaveText(/Lihat detail/);
  await expect(page.locator('#side-projects-title')).toHaveText('Proyek sampingan');
  await context.close();
});

test('intro section is labelled by its heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#intro')).toHaveAttribute('aria-labelledby', 'intro-title');
  await expect(page.locator('#intro-title')).toHaveText(/Ashandi/);
});

test('reduced motion double click navigates once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work-teazzi');
  const card = page.locator('[data-zoom-source="teazzi"]');
  await card.dblclick();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#work-teazzi$/);
});
