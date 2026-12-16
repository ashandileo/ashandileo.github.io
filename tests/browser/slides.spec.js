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
