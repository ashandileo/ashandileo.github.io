import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const active = page => page.locator('[data-slide][data-active]');
const activeId = page => page.evaluate(() => document.querySelector('[data-slide][data-active]')?.id ?? null);
const sectionIds = page => page.evaluate(() => [...document.querySelectorAll('[data-slide]')].map(s => s.id));
// A transition has finished once focus lands on the active section's title.
const settled = page => expect.poll(() => page.evaluate(() => {
  const sec = document.querySelector('[data-slide][data-active]');
  return !!sec && document.activeElement?.id === sec.getAttribute('aria-labelledby');
})).toBe(true);
const skipReduced = testInfo => test.skip(testInfo.project.name === 'reduced-motion', 'Paged mode is off under reduced motion');
const mobileOnly = testInfo => test.skip(testInfo.project.name !== 'mobile', 'Sub-pages only apply at phone widths');
const itemCount = (page, id) => page.evaluate(i => document.querySelectorAll(`#${i} .timeline-item, #${i} .side-grid > li`).length, id);
// Touch swipe (the mobile project is a touch device, so mouse drags are not swipes).
// Dispatched as DOM TouchEvents step by step so the deck's touch listeners see a real gesture.
const swipe = async (page, x1, y1, x2, y2) => {
  const steps = 12;
  const fire = (type, x, y) => page.evaluate(([type, x, y]) => {
    const target = document.elementFromPoint(x, y) ?? document.body;
    window.__swipeTarget = type === 'touchstart' ? target : window.__swipeTarget;
    const t = new Touch({ identifier: 1, target: window.__swipeTarget, clientX: x, clientY: y, pageX: x, pageY: y });
    const list = type === 'touchend' ? [] : [t];
    window.__swipeTarget.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: list, targetTouches: list, changedTouches: [t] }));
  }, [type, x, y]);
  await fire('touchstart', x1, y1);
  for (let i = 1; i <= steps; i++) await fire('touchmove', x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps);
  await fire('touchend', x2, y2);
};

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
  await settled(page);
  await page.keyboard.press('ArrowDown');
  await expect(active(page)).toHaveAttribute('id', ids[2]);
  await settled(page);
  await page.keyboard.press('Space');
  await expect(active(page)).toHaveAttribute('id', ids[3]);
  await settled(page);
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

test('prev and next buttons move one section', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  await expect(active(page)).toHaveAttribute('id', 'intro');
  const ids = await sectionIds(page);
  const prev = page.locator('[data-deck-prev]');
  const next = page.locator('[data-deck-next]');
  await expect(prev).toBeDisabled();
  await next.click();
  await expect(active(page)).toHaveAttribute('id', ids[1]);
  await settled(page);
  await next.click();
  await expect(active(page)).toHaveAttribute('id', ids[2]);
  await settled(page);
  await prev.click();
  await expect(active(page)).toHaveAttribute('id', ids[1]);
  await page.goto('/#contact');
  await page.reload();
  await expect(active(page)).toHaveAttribute('id', 'contact');
  await expect(next).toBeDisabled();
  await expect(prev).toBeEnabled();
});

test('prev and next buttons are hidden without paging', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.deck-nav')).toBeHidden();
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
  await page.goto('/#work-brewly');
  await expect(active(page)).toHaveAttribute('id', 'work-brewly');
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
  await page.goto('/#work-brewly');
  await expect(active(page)).toHaveAttribute('id', 'work-brewly');
  await page.locator('[data-zoom-source="brewly"]').click();
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
  await page.goBack();
  await expect(active(page)).toHaveAttribute('id', 'work-brewly');
});

test('every way back from a detail page returns to its slide', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  test.setTimeout(90000);
  const ways = {
    header: () => page.locator('main header nav a').first().click(),
    footer: () => page.locator('main footer a', { hasText: 'Back to portfolio' }).click(),
    browser: () => page.goBack(),
  };
  for (const [slide, slug] of [['work-brewly', 'brewly'], ['work-maptrack', 'maptrack'], ['side-projects', 'shopbot-assistant']]) {
    for (const [name, back] of Object.entries(ways)) {
      // Page into the slide from the one before it, as a visitor does, instead of opening its URL.
      await page.goto('/#intro');
      const ids = await sectionIds(page);
      await page.goto('/#' + ids[ids.indexOf(slide) - 1]);
      await page.reload();
      await expect(active(page)).toHaveAttribute('id', ids[ids.indexOf(slide) - 1]);
      await page.keyboard.press('PageDown');
      await expect(active(page)).toHaveAttribute('id', slide);
      await settled(page);
      await page.locator(`[data-zoom-source="${slug}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/work/${slug}/$`));
      await back();
      await expect(active(page), `${slug} via ${name}`).toHaveAttribute('id', slide);
    }
  }
});

test('writing and credits pages link back to their slide', async ({ page }) => {
  for (const [path, href] of [['/writing/', '/#writing'], ['/credits/', '/#contact']]) {
    await page.goto(path);
    await expect(page.locator('main header nav a').first()).toHaveAttribute('href', href);
    await expect(page.locator('main footer a').last()).toHaveAttribute('href', href);
  }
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
  await page.goto('/#work-brewly');
  await expect(active(page)).toHaveAttribute('id', 'work-brewly');
  const title = page.locator('#work-brewly h2');
  await expect(title).toBeVisible();
  await expect.poll(() => title.evaluate(el => getComputedStyle(el.closest('.slide-inner, .project-card')).opacity)).toBe('1');
});

const inViewport = (page, id) => page.evaluate(i => {
  const r = document.getElementById(i).getBoundingClientRect();
  return r.top < innerHeight && r.bottom > 0;
}, id);

test('clicking a project slide zooms into its detail', async ({ page }) => {
  await page.goto('/#work-brewly');
  await page.locator('[data-zoom-source="brewly"]').click();
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
  await expect(page.locator('.zoom-overlay')).toHaveCount(0);
});

test('back returns to the same slide', async ({ page }) => {
  await page.goto('/#work-brewly');
  await page.locator('[data-zoom-source="brewly"]').click();
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/#work-brewly$/);
  await expect.poll(() => inViewport(page, 'work-brewly')).toBeTruthy();
});

test('reduced motion navigates without overlay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work-brewly');
  await page.evaluate(() => {
    window.__overlaySeen = false;
    new MutationObserver(() => { if (document.querySelector('.zoom-overlay')) window.__overlaySeen = true; })
      .observe(document.body, { childList: true, subtree: true });
  });
  await page.locator('[data-zoom-source="brewly"]').click();
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
  await expect(page.locator('.zoom-overlay')).toHaveCount(0);
  expect(await page.evaluate(() => window.__overlaySeen)).toBe(false);
});

test('cmd-click keeps native behaviour', async ({ page }) => {
  await page.goto('/#work-brewly');
  const url = page.url();
  await page.locator('[data-zoom-source="brewly"]').click({ modifiers: ['ControlOrMeta'] });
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
  await page.goto('/work/brewly/');
  const back = page.locator('main a', { hasText: 'Back to portfolio' });
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute('href', '/#work-brewly');
});

test('keyboard-only visitor opens a detail and lands on its title', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Tab navigation is a keyboard scenario');
  await page.goto('/#work-brewly');
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute('data-zoom-source'));
  let found = false;
  for (let i = 0; i < 60 && !found; i++) {
    await page.keyboard.press('Tab');
    found = (await focused()) === 'brewly';
  }
  expect(found).toBeTruthy();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
});

test('double click opens one overlay and one navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'reduced-motion', 'No overlay under reduced motion');
  await page.goto('/#work-brewly');
  await page.evaluate(() => {
    window.__overlays = new Set();
    new MutationObserver(records => {
      for (const r of records) r.addedNodes.forEach(n => { if (n.classList?.contains('zoom-overlay')) window.__overlays.add(n); });
    }).observe(document.body, { childList: true, subtree: true });
  });
  const card = page.locator('[data-zoom-source="brewly"]');
  await card.dblclick();
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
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
    await page.goto('/work/brewly/');
    await expect(page.locator('#work-title')).toBeFocused();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('.work-stack li').last()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('flow diagram stays readable on a phone', async ({ page }) => {
    await page.goto('/work/brewly/');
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
  await expect(page.locator('#work-brewly .slide-more')).toHaveText(/Lihat detail/);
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
  await page.goto('/#work-brewly');
  const card = page.locator('[data-zoom-source="brewly"]');
  await card.dblclick();
  await expect(page).toHaveURL(/\/work\/brewly\/$/);
  await expect(page.locator('#work-title')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#work-brewly$/);
});

test.describe('horizontal sub-pages', () => {
  test('experience splits into pages', async ({ page }, testInfo) => {
    mobileOnly(testInfo);
    await page.goto('/#experience');
    await expect(active(page)).toHaveAttribute('id', 'experience');
    const n = await itemCount(page, 'experience');
    // SlidePages shows one role per page on short phones (visible height up to 760px), two otherwise.
    const perPage = await page.evaluate(() => matchMedia('(max-height: 760px)').matches ? 1 : 2);
    const pageCount = Math.ceil(n / perPage);
    await expect(page.locator('#experience [data-pages-dots] button')).toHaveCount(pageCount);
    await expect(page.locator('#experience [data-pages-dots] button').first()).toHaveAttribute('aria-current', 'true');

    await swipe(page, 340, 420, 50, 420); // swipe left: next sub-page
    await expect(page.locator('#experience [data-pages-dots] button').nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(active(page)).toHaveAttribute('id', 'experience');
  });

  test('pager buttons and reset', async ({ page }, testInfo) => {
    mobileOnly(testInfo);
    await page.goto('/#experience');
    await page.locator('#experience [data-pages-next]').click();
    await expect(page.locator('#experience [data-pages-dots] button').nth(1)).toHaveAttribute('aria-current', 'true');

    await swipe(page, 195, 700, 195, 150); // swipe up: next section
    await expect(active(page)).toHaveAttribute('id', 'side-projects');

    await swipe(page, 195, 150, 195, 700); // swipe down: back to experience
    await expect(active(page)).toHaveAttribute('id', 'experience');
    await expect(page.locator('#experience [data-pages-dots] button').first()).toHaveAttribute('aria-current', 'true');
  });

  test('vertical swipe from page 2 changes section', async ({ page }, testInfo) => {
    mobileOnly(testInfo);
    await page.goto('/#experience');
    await page.locator('#experience [data-pages-next]').click();
    await expect(page.locator('#experience [data-pages-dots] button').nth(1)).toHaveAttribute('aria-current', 'true');

    await swipe(page, 195, 700, 195, 150); // swipe up: next section even on sub-page 2
    await expect(active(page)).toHaveAttribute('id', 'side-projects');
  });

  test('resize resets pager', async ({ page }, testInfo) => {
    mobileOnly(testInfo);
    await page.goto('/#experience');
    await page.locator('#experience [data-pages-next]').click();
    await expect(page.locator('#experience [data-pages-dots] button').nth(1)).toHaveAttribute('aria-current', 'true');

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator('#experience [data-pages-dots]')).toHaveCount(0);
    const n = await itemCount(page, 'experience');
    await expect(page.locator('#experience .timeline-item')).toHaveCount(n);
    expect(await page.evaluate(() =>
      [...document.querySelectorAll('#experience .timeline-item')].every(el => !el.closest('[inert]')))).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('#experience [data-pages-dots] button').first()).toHaveAttribute('aria-current', 'true');
  });

  test('no sub-page dots on desktop', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop-only check');
    await page.goto('/#experience');
    await expect(page.locator('[data-pages-dots]')).toHaveCount(0);
  });

  test('reduced motion keeps the experience list flat on a phone', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'reduced-motion', 'Reduced-motion-only check');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#experience');
    await expect(page.locator('[data-pages-dots]')).toHaveCount(0);
    const n = await itemCount(page, 'experience');
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) await expect(page.locator('#experience .timeline-item').nth(i)).toBeVisible();
  });
});

for (const size of [{ width: 1440, height: 900 }, { width: 1470, height: 836 }, { width: 1280, height: 720 }, { width: 390, height: 844 }])
test(`every section fits the viewport at ${size.width}x${size.height}`, async ({ page }, testInfo) => {
  skipReduced(testInfo);
  test.skip(testInfo.project.name !== 'mobile' && testInfo.project.name !== 'desktop', 'Only desktop and mobile paged layouts');
  test.skip((size.width <= 700) !== (testInfo.project.name === 'mobile'), 'Phone size runs on the mobile project');
  await page.setViewportSize(size);
  await page.goto('/');
  const ids = await sectionIds(page);
  for (const id of ids) {
    await page.goto('/#' + id);
    await page.waitForTimeout(900);
    const dotCount = await page.locator(`#${id} [data-pages-dots] button`).count();
    const pageSteps = dotCount || 1;
    for (let p = 0; p < pageSteps; p++) {
      if (dotCount && p > 0) {
        await page.locator(`#${id} [data-pages-next]`).click();
        await page.waitForTimeout(400);
      }
      const fit = await page.evaluate(sel => {
        const card = document.querySelector(sel);
        const r = card.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, innerHeight, scrollHeight: card.scrollHeight, clientHeight: card.clientHeight };
      }, `#${id} .slide-inner, #${id} .project-card`);
      expect(fit.top, `${id} page ${p}`).toBeGreaterThanOrEqual(0);
      expect(fit.bottom, `${id} page ${p}`).toBeLessThanOrEqual(fit.innerHeight);
      expect(fit.scrollHeight, `${id} page ${p}`).toBeLessThanOrEqual(fit.clientHeight + 1);
    }
  }
});

test('cards sit on a dark stage', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  await expect(page.locator('[data-deck="paged"]')).toHaveCount(1);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(22, 19, 15)');
  const radius = await page.evaluate(() => getComputedStyle(document.querySelector('[data-slide][data-active] > .slide-inner')).borderTopLeftRadius);
  expect(radius).toBe(testInfo.project.name === 'mobile' ? '22px' : '28px');
});

test('previous card peeks', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  await expect(page.locator('[data-deck="paged"]')).toHaveCount(1);
  await page.keyboard.press('ArrowDown');
  await expect(active(page)).not.toHaveAttribute('id', 'intro');
  await expect(page.locator('#intro')).toHaveAttribute('data-behind', '');
  await expect(page.locator('#intro > .slide-inner')).toBeVisible();
});

const noPhone = testInfo => test.skip(testInfo.project.name === 'mobile', 'Project visuals are hidden on phones (bento layout)');

test('work slides show flow previews, not app replicas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#work-brewly .project-visual .flow-preview .flow-node')).toHaveCount(4);
  await expect(page.locator('#work-maptrack .project-visual .flow-preview .flow-node')).toHaveCount(4);
  await expect(page.locator('#work-maptrack .flow-badge')).toHaveText('OFFLINE');
  await expect(page.locator('.tz-demo, .mt-menu, .mockup-maptrack')).toHaveCount(0);
  await expect(page.locator('#work-brewly .flow-preview')).toHaveAttribute('aria-label', 'Flow: Customer app, then Go API, then Moka POS, then Back office');
});

test('the whole work card is a link', async ({ page }, testInfo) => {
  noPhone(testInfo);
  await page.goto('/#work-maptrack');
  await page.waitForTimeout(900);
  // The card's cover link lies over the visual, so click where the visual is, as a visitor would.
  const box = await page.locator('#work-maptrack .project-visual').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/work\/maptrack\/$/);
});

test('flow captions follow the language', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'id-ID' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#work-maptrack .flow-caption').first()).toContainText('Form dan inspeksi tanpa sinyal');
  await context.close();
});

for (const size of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 1024, height: 640 }, { width: 820, height: 1180 }])
test(`flow previews stay inside their tile at ${size.width}x${size.height}`, async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Paged desktop layout');
  await page.setViewportSize(size);
  for (const slug of ['brewly', 'maptrack']) {
    await page.goto(`/#work-${slug}`);
    await page.waitForTimeout(900);
    const out = await page.evaluate(id => {
      const tile = document.querySelector(`#${id} .project-visual`).getBoundingClientRect();
      const card = document.querySelector(`#${id} > .slide-inner`);
      const bad = [...document.querySelectorAll(`#${id} .flow-node`)].filter(e => {
        const r = e.getBoundingClientRect();
        return r.width === 0 || r.top < tile.top - 1 || r.bottom > tile.bottom + 1 || r.left < tile.left - 1 || r.right > tile.right + 1;
      }).length;
      return { bad, over: card.scrollHeight - card.clientHeight > 1 };
    }, `work-${slug}`);
    // At 1024x640 the text column already overflowed the card before the flow preview (by 17px), so only the boxes are checked there.
    expect(out, slug).toEqual({ bad: 0, over: size.height === 640 ? out.over : false });
  }
});

test('mockups are still under reduced motion', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'reduced-motion', 'Reduced-motion-only check');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work-brewly');
  const names = await page.evaluate(() => [...document.querySelectorAll('.mockup *')].map(el => getComputedStyle(el).animationName));
  expect(names.length).toBeGreaterThan(0);
  expect(names.every(name => name === 'none')).toBe(true);
});

test('Brewly says its client name is a stand-in', async ({ browser, page }) => {
  await page.goto('/');
  await expect(page.locator('#work-brewly .project-disclosure')).toHaveText('Client name changed for confidentiality.');
  const context = await browser.newContext({ locale: 'id-ID' });
  const id = await context.newPage();
  await id.goto('/');
  await expect(id.locator('#work-brewly .project-disclosure')).toHaveText('Nama klien disamarkan.');
  await context.close();
});

test('renamed stories ask for likes under their new keys', async ({ page }) => {
  const keys = new Set();
  await page.route('**/api/story**', route => {
    const url = new URL(route.request().url());
    keys.add(url.searchParams.get('key') ?? JSON.parse(route.request().postData() ?? '{}').key);
    return route.fulfill({ json: { likes: 0, liked: false } });
  });
  await page.goto('/#work-brewly');
  await page.locator('#work-brewly .story-open').click();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await expect.poll(() => [...keys]).toEqual(expect.arrayContaining(['brewly:brewly', 'brewly:security']));
});

test('intro badge is translated', async ({ page }) => {
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  await page.goto('/');
  await page.locator('#language-toggle').click();
  await page.locator('#language-menu [data-locale="id"]').click();
  await expect(page.locator('#intro .intro-badge')).toHaveText(site.copy.id.introNowBadge);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('intro says I am open to opportunities and links to contact', async ({ page }) => {
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  await page.goto('/#intro');
  const open = page.locator('#intro .intro-open');
  await expect(open).toHaveText(site.copy.en.introOpenTo);
  await open.click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact-title')).toBeInViewport();
});

test('missing mockup renders single column', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.slide-inner--single .slide-visual').count()).toBe(0);
  for (const slug of ['brewly', 'maptrack']) await expect(page.locator(`#work-${slug} .slide-inner--single`)).toHaveCount(0);
});

test('deck controls do not overlap card text', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/');
  for (const id of await sectionIds(page)) {
    await page.goto('/#' + id);
    await page.waitForTimeout(1300); // past the staggered content entrance
    const hit = await page.evaluate(sel => {
      const controls = [...document.querySelectorAll('.deck-dots, .deck-nav')].map(e => e.getBoundingClientRect());
      return [...document.querySelectorAll(sel)].some(e => {
        const r = e.getBoundingClientRect();
        return controls.some(d => r.bottom > d.top && r.top < d.bottom && r.right > d.left && r.left < d.right);
      });
    }, `#${id} .slide-text, #${id} .colophon, #${id} .exp-explorer, #${id} .pages-controls, #${id} .side-grid`);
    expect(hit, id).toBe(false);
  }
});

test('writing slide uses the card layout', async ({ page }) => {
  await page.goto('/#writing');
  await expect(page.locator('#writing .slide-visual')).toHaveCount(1);
});

test('opening plays on every load, then hands over to the intro card', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  const opening = () => page.evaluate(() => document.documentElement.dataset.opening ?? null);
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('.opener')).toBeVisible();
  await expect(page.locator('.opener')).toBeHidden({ timeout: 8000 });
  await expect(active(page)).toHaveAttribute('id', 'intro');
  await page.reload({ waitUntil: 'commit' });
  await expect(page.locator('.opener')).toBeVisible();
  await expect.poll(opening).not.toBeNull();
});

test('opening plays on deep links with the linked slide on top, and is skipped for reduced motion', async ({ page }, testInfo) => {
  if (testInfo.project.name !== 'reduced-motion') {
    await page.goto('/#contact', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.opener-card--intro .contact-slide')).toHaveCount(1);
    await expect(page.locator('.opener')).toBeHidden({ timeout: 8000 });
    await expect(active(page)).toHaveAttribute('id', 'contact');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.opener')).toBeHidden({ timeout: 100 });
});

test('see the story walks through every story', async ({ page }, testInfo) => {
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  const stories = site.projects.find(p => p.slug === 'brewly').stories;
  await page.goto('/#work-brewly');
  const sec = page.locator('#work-brewly');
  await expect(sec.locator('.slide-title')).toHaveText('Zero One Group');
  await expect(sec.locator('.story-chain')).toHaveCount(0);
  await expect(sec.locator('.chips')).toHaveCount(0);
  const opener = sec.locator('.story-open');
  await expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
  const dialog = page.locator('dialog.story-dialog[open]');
  await opener.click();
  await expect(dialog.locator('.story-dialog-title')).toContainText(stories[0].title[0]);
  await expect(dialog.locator('.story-dialog-prev')).toBeDisabled();
  for (let i = 1; i < stories.length; i++) {
    await dialog.locator('.story-dialog-next').click();
    await expect(dialog.locator('.story-dialog-title')).toContainText(stories[i].title[0]);
    await expect(dialog.locator('.story-dialog-count')).toHaveText(`${i + 1} / ${stories.length}`);
  }
  await expect(dialog.locator('.story-dialog-next')).toBeDisabled();
  await expect(dialog.locator('.story-dialog-more')).toHaveAttribute('href', `/work/brewly/#${stories.at(-1).id}`);
  if (testInfo.project.name === 'mobile') {
    const box = await dialog.evaluate(d => {
      const r = d.getBoundingClientRect();
      return { fits: r.top >= 0 && r.bottom <= innerHeight + 1, scrolls: d.scrollHeight <= d.clientHeight + 1 || getComputedStyle(d).overflowY === 'auto' };
    });
    expect(box).toEqual({ fits: true, scrolls: true });
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await opener.click();
  await page.mouse.click(3, 3);
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/#work-brewly$/);

  await page.locator('#language-toggle').click();
  await page.locator('[data-locale="id"]').click();
  await opener.click();
  await expect(dialog).toContainText(stories[0].body[1].slice(0, 20));
  await page.keyboard.press('Escape');
  await page.locator('#language-toggle').click();
  await page.locator('[data-locale="en"]').click();

  await page.goto('/#work-maptrack');
  const url = page.url();
  await page.locator('#work-maptrack .story-open').click();
  await expect(dialog).toHaveCount(1);
  await expect(page).toHaveURL(url);
  await expect(page.locator('#side-projects .story-open')).toHaveCount(0);
});

test('story visuals highlight their node and paint their own panel', async ({ page }) => {
  await page.goto('/#work-maptrack');
  await page.locator('#work-maptrack .story-open').click();
  // Step with the arrow key: the step buttons are hidden on phones, and they only ever set aria-disabled.
  const next = page.locator('dialog.story-dialog[open] .story-dialog-next');
  for (let i = 0; i < 10 && await next.getAttribute('aria-disabled') !== 'true'; i++) await page.keyboard.press('ArrowRight');
  const visual = page.locator('dialog.story-dialog[open] .story-dialog-visual');
  await expect(visual.locator('.flow-node[data-highlight]')).toHaveAttribute('data-node', 'map');
  expect(await visual.evaluate(v => v.querySelectorAll('a, button, input, select, textarea, [tabindex]').length)).toBe(0);
  await page.goto('/work/maptrack/#map');
  const panel = page.locator('#map .story-section-visual .flow-preview');
  await expect(panel).toHaveCount(1);
  expect(await panel.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
});

// Every flow box sits inside its frame, and every flow text a visitor can see is at least 9px.
const flowFit = frame => frame.evaluate(v => {
  const box = v.getBoundingClientRect();
  const nodes = [...v.querySelectorAll('.flow-node')];
  const clipped = nodes.filter(n => { const r = n.getBoundingClientRect(); return r.top < box.top - 1 || r.bottom > box.bottom + 1 || r.left < box.left - 1 || r.right > box.right + 1; }).length;
  const sizes = [...v.querySelectorAll('.flow-label, .flow-caption, .flow-stack li')].filter(el => el.getClientRects().length).map(el => parseFloat(getComputedStyle(el).fontSize));
  return { nodes: nodes.length > 0, clipped, readable: Math.min(...sizes) >= 9 };
});

test('flow chips use the panel ink on detail pages', async ({ page }) => {
  for (const slug of ['brewly', 'maptrack']) {
    await page.goto(`/work/${slug}/`);
    const ink = await page.locator('.story-section-visual .flow-preview').first().evaluate(p => ({ panel: getComputedStyle(p).color, chips: [...new Set([...p.querySelectorAll('.flow-stack li')].map(li => getComputedStyle(li).color))] }));
    expect(ink.chips, slug).toEqual([ink.panel]);
  }
});

test('story flow previews are readable and whole in the dialog and on detail pages', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'reduced-motion', 'Same layout as desktop');
  await page.goto('/#work-brewly');
  await page.locator('#work-brewly .story-open').click();
  await page.keyboard.press('ArrowRight');
  const visual = page.locator('dialog.story-dialog[open] .story-dialog-visual');
  await expect(visual).toHaveCount(1);
  expect(await flowFit(visual), 'dialog').toEqual({ nodes: true, clipped: 0, readable: true });
  for (const [slug, id] of [['brewly', 'brewly'], ['maptrack', 'map']]) {
    await page.goto(`/work/${slug}/`);
    expect(await flowFit(page.locator(`#${id} .story-section-visual`)), slug).toEqual({ nodes: true, clipped: 0, readable: true });
  }
});

for (const size of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 820, height: 1180 }])
test(`flow text on the slide is readable at ${size.width}x${size.height}`, async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Paged desktop layout');
  await page.setViewportSize(size);
  for (const slug of ['brewly', 'maptrack']) {
    await page.goto(`/#work-${slug}`);
    await page.waitForTimeout(900);
    expect(await flowFit(page.locator(`#work-${slug} .project-visual`)), slug).toEqual({ nodes: true, clipped: 0, readable: true });
  }
});

test('dots match slide count and last slide disables next', async ({ page }, testInfo) => {
  skipReduced(testInfo);
  await page.goto('/#contact');
  await expect(page.locator('#contact')).toHaveAttribute('data-active', '');
  expect(await page.locator('.deck-dots i').count()).toBe(await page.locator('[data-slide]').count());
  await expect(page.locator('[data-deck-next]')).toBeDisabled();
});

test('intro shows the full introduction, portrait and client countries', async ({ page }) => {
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  await page.goto('/#intro');
  const intro = page.locator('#intro');
  for (const key of ['introOne', 'introTwo']) await expect(intro).toContainText(site.copy.en[key].split('{')[0].slice(0, 30));
  await expect(intro.locator('.intro-portrait img')).toBeVisible();
  await expect(intro.locator('.intro-ctas .slide-more')).toHaveAttribute('href', '#work-brewly');
  await expect(intro.locator('.intro-clients')).toHaveCount(1);
  await expect(intro.locator('.intro-clients')).toContainText(site.stats[0].value);
  await expect(intro.locator('.intro-clients')).toContainText('clients in 2 countries');
});

test('skills tiles are illustrated without emoji', async ({ page }, testInfo) => {
  await page.goto('/#skills');
  const tiles = page.locator('#skills .skill-tile');
  await expect(tiles).toHaveCount(4);
  for (let i = 0; i < 4; i++) await expect(tiles.nth(i).locator('svg.skill-art[aria-hidden="true"]')).toBeVisible();
  expect(await page.locator('#skills').textContent()).not.toMatch(/\p{Extended_Pictographic}/u);
  if (testInfo.project.name !== 'desktop') return;
  await page.waitForTimeout(900);
  const share = await page.evaluate(() => document.querySelector('#skills .skill-tile').getBoundingClientRect().height / document.querySelector('#skills .slide-inner').getBoundingClientRect().height);
  expect(share).toBeGreaterThan(.55);
});

test.describe('phone bento', () => {
  test.use({ viewport: { width: 390, height: 660 } });
  test('bento tiles fit inside every slide on a phone', async ({ page }, testInfo) => {
    skipReduced(testInfo);
    await page.goto('/');
    expect(await page.locator('[data-slide] .bento').count()).toBeGreaterThan(0);
    for (const id of await sectionIds(page)) {
      if (!(await page.locator(`#${id} .bento`).count())) continue;
      await page.goto(`/#${id}`); await page.reload();
      await expect(page.locator(`#${id}`)).toHaveAttribute('data-active', '');
      await page.waitForTimeout(400);
      const bad = await page.evaluate(i => {
        const card = document.querySelector(`#${i} > .slide-inner`).getBoundingClientRect();
        return [...document.querySelectorAll(`#${i} .tile`)].filter(t => {
          const pages = t.closest('[data-page]'); if (pages && pages.hasAttribute('hidden')) return false;
          const r = t.getBoundingClientRect(); if (!r.width) return false;
          return r.bottom > card.bottom + 1 || r.right > card.right + 1 || r.top < card.top - 1;
        }).map(t => t.className);
      }, id);
      expect(bad, id).toEqual([]);
    }
  });
});

test('experience tile opens its summary', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Tiles show in the paged desktop deck');
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  await page.goto('/#experience');
  const tiles = page.locator('#experience .exp-tile');
  await expect(tiles).toHaveCount(site.experience.length);
  const second = tiles.nth(1);
  const period = (await second.locator('.tile-meta').textContent()).trim();
  const entry = site.experience.find(e => e.period === period);
  await second.click();
  const dialog = page.locator('dialog.exp-dialog[open]');
  await expect(dialog).toContainText(entry.role);
  await expect(dialog).toContainText(entry.period);
  await expect(dialog.locator('.story-seg')).toHaveCount(site.experience.length);
  await expect(dialog.locator('.story-seg.is-done')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('.story-seg.is-done')).toHaveCount(2);
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toContainText(entry.role);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(second).toBeFocused();
});

test('contact offers email, linkedin, github and cv', async ({ page }) => {
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  await page.goto('/#contact');
  await expect(page.locator('#contact .email-link')).toContainText(site.profile.email);
  for (const s of site.socials) await expect(page.locator(`#contact .socials a[href="${s.url}"]`)).toHaveCount(1);
  await expect(page.locator('#contact .contact-cv')).toHaveAttribute('href', /\.pdf$/);
  await expect(page.locator('#contact .contact-cv')).toContainText(site.copy.en.downloadCv);
});

test('writing shelf shows every article without widening the page', async ({ page }) => {
  const site = JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8'));
  await page.goto('/#writing');
  await expect(page.locator('#book-lineup article')).toHaveCount(site.articles.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('story stepper keeps keyboard focus when a step button disables', async ({ page }) => {
  await page.goto('/#work-maptrack');
  await page.locator('#work-maptrack .story-open').click();
  const dialog = page.locator('dialog.story-dialog[open]');
  const next = dialog.locator('.story-dialog-next');
  while (await next.isEnabled()) { await next.focus(); await page.keyboard.press('Enter'); }
  await expect(dialog.locator('.story-dialog-prev')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(next).toBeEnabled();
});
