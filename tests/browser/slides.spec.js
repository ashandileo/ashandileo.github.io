import { test, expect } from '@playwright/test';

test('deck turns motion on and scroll stays free', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'reduced-motion', 'Motion is off under reduced motion');
  await page.goto('/');
  await expect(page.locator('[data-motion="on"]')).toHaveCount(1);
  const slides = await page.locator('[data-slide]').count();
  await expect(page.locator('[data-slide] [data-motion-target]')).toHaveCount(slides);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test('keyboard moves through slides', async ({ page }) => {
  await page.goto('/');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  const contactVisible = () => page.evaluate(() => {
    const r = document.getElementById('contact').getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  });
  // 6 presses reach the end on desktop; tall slides on phones need a few more.
  for (let i = 0; i < 12 && !(await contactVisible()); i++) {
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(400);
  }
  expect(await contactVisible()).toBeTruthy();
});

test('reduced motion disables deck motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-motion="on"]')).toHaveCount(0);
  await expect(page.locator('[data-motion-target]')).toHaveCount(0);
  const targets = page.locator('.slide-inner, .project-card');
  const n = await targets.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const s = await targets.nth(i).evaluate(el => { const c = getComputedStyle(el); return [c.opacity, c.transform]; });
    expect(s).toEqual(['1', 'none']);
  }
});

test('with motion on, a mid-deck slide title is fully visible once scrolled to', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'reduced-motion', 'Motion is off under reduced motion');
  await page.goto('/');
  await expect(page.locator('[data-motion="on"]')).toHaveCount(1);
  await page.locator('#work-teazzi').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById('work-teazzi').scrollIntoView({ behavior: 'instant' }));
  const title = page.locator('#work-teazzi h2');
  await expect.poll(() => title.evaluate(el => getComputedStyle(el.closest('[data-motion-target]')).opacity)).toBe('1');
  await expect(title).toBeVisible();
});

const inViewport = (page, id) => page.evaluate(i => {
  const r = document.getElementById(i).getBoundingClientRect();
  return r.top < innerHeight && r.bottom > 0;
}, id);

test('clicking a project slide zooms into its detail', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-zoom-source="teazzi"]').scrollIntoViewIfNeeded();
  await page.locator('[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
  await expect(page.locator('.zoom-overlay')).toHaveCount(0);
});

test('back returns to the same slide', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-zoom-source="teazzi"]').scrollIntoViewIfNeeded();
  await page.locator('[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/#work-teazzi$/);
  await expect.poll(() => inViewport(page, 'work-teazzi')).toBeTruthy();
});

test('reduced motion navigates without overlay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => {
    window.__overlaySeen = false;
    new MutationObserver(() => { if (document.querySelector('.zoom-overlay')) window.__overlaySeen = true; })
      .observe(document.body, { childList: true, subtree: true });
  });
  await page.locator('[data-zoom-source="teazzi"]').scrollIntoViewIfNeeded();
  await page.locator('[data-zoom-source="teazzi"]').click();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('.zoom-overlay')).toHaveCount(0);
  expect(await page.evaluate(() => window.__overlaySeen)).toBe(false);
});

test('cmd-click keeps native behaviour', async ({ page }) => {
  await page.goto('/');
  const url = page.url();
  await page.locator('[data-zoom-source="teazzi"]').scrollIntoViewIfNeeded();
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
  await page.goto('/');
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
  await page.goto('/');
  await page.evaluate(() => {
    window.__overlays = new Set();
    new MutationObserver(records => {
      for (const r of records) r.addedNodes.forEach(n => { if (n.classList?.contains('zoom-overlay')) window.__overlays.add(n); });
    }).observe(document.body, { childList: true, subtree: true });
  });
  const card = page.locator('[data-zoom-source="teazzi"]');
  await card.scrollIntoViewIfNeeded();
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
  await page.goto('/');
  const card = page.locator('[data-zoom-source="teazzi"]');
  await card.scrollIntoViewIfNeeded();
  await card.dblclick();
  await expect(page).toHaveURL(/\/work\/teazzi\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#work-teazzi$/);
});
