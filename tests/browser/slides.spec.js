import { test, expect } from '@playwright/test';

test('deck turns motion on and scroll stays free', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-motion="on"]')).toHaveCount(1);
  const slides = await page.locator('[data-slide]').count();
  await expect(page.locator('[data-slide] [data-motion-target]')).toHaveCount(slides);
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(50);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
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
  const heads = page.locator('[data-slide] h2, [data-slide] h1');
  const n = await heads.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    expect(await heads.nth(i).evaluate(el => getComputedStyle(el).opacity)).toBe('1');
  }
});

test('with motion on, a mid-deck slide title is fully visible once scrolled to', async ({ page }) => {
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
  await page.waitForTimeout(1000);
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
  await page.locator('[data-zoom-source="teazzi"]').click({ modifiers: ['Meta'] });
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
