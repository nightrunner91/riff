const { test, expect } = require('@playwright/test');
const { openTools } = require('./helpers');

/* A 390 x 844 viewport is a common phone size. The app is desktop-first, but
   every control must still be reachable and nothing may scroll sideways. */
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

async function hitTest(page, selector) {
  return page.evaluate((selector) => {
    const vw = innerWidth;
    const vh = innerHeight;
    return [...document.querySelectorAll(selector)]
      .filter((el) => !el.hidden && el.getClientRects().length)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return {
          id: el.id || el.textContent.trim(),
          inside: r.left >= 0 && r.right <= vw && r.top >= 0 && r.bottom <= vh,
          hit: Boolean(hit) && (el === hit || el.contains(hit))
        };
      });
  }, selector);
}

test('keeps the toolbar and both panes inside a 390 px viewport', async ({ page }) => {
  await page.goto('/');

  const layout = await page.evaluate(() => {
    const vw = innerWidth;
    const vh = innerHeight;
    const editor = document.getElementById('editor').getBoundingClientRect();
    const consoleBox = document.getElementById('console').getBoundingClientRect();
    return {
      vw,
      vh,
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      editorHeight: editor.height,
      consoleHeight: consoleBox.height,
      consoleBottom: consoleBox.bottom
    };
  });

  expect(layout.scrollWidth).toBe(layout.vw);
  expect(layout.bodyScrollWidth).toBe(layout.vw);
  expect(layout.editorHeight).toBeGreaterThan(0);
  expect(layout.consoleHeight).toBeGreaterThan(0);
  expect(layout.consoleBottom).toBeLessThanOrEqual(layout.vh);

  const buttons = await hitTest(page, '#toolbar .btn');
  expect(buttons.map((button) => button.id)).toEqual([
    'run',
    'clear',
    'tools'
  ]);
  for (const button of buttons) {
    expect(button, button.id).toMatchObject({ inside: true, hit: true });
  }

  await openTools(page);
  const items = await hitTest(page, '#tools-menu .menu-item');
  expect(items.map((item) => item.id)).toEqual(['share', 'history', 'snippets', 'export']);
  for (const item of items) {
    expect(item, item.id).toMatchObject({ inside: true, hit: true });
  }
  await page.keyboard.press('Escape');
});

test('opens every dialog with its controls inside the viewport', async ({ page }) => {
  await page.goto('/');

  const dialogs = [
    ['#history', '#history-modal', '#history-close'],
    ['#snippets', '#snippets-modal', '#snippets-close'],
    ['#export', '#export-modal', '#export-close']
  ];

  for (const [trigger, modal, close] of dialogs) {
    await openTools(page);
    await page.locator(trigger).click();
    await expect(page.locator(modal)).toBeVisible();

    const card = await page.evaluate((modal) => {
      const rect = document.querySelector(modal + ' .card').getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom };
    }, modal);
    expect(card.top).toBeGreaterThanOrEqual(0);
    expect(card.bottom).toBeLessThanOrEqual(844);

    for (const control of await hitTest(page, modal + ' .btn')) {
      expect(control, modal + ' ' + control.id).toMatchObject({ inside: true, hit: true });
    }

    await page.locator(close).click();
    await expect(page.locator(modal)).toBeHidden();
  }
});

test('runs a snippet and scrolls the console on a phone', async ({ page }) => {
  await page.goto('/');

  const code = Array.from({ length: 40 }, (_, index) => `console.log('line ${index + 1}');`);
  await page.locator('#code').fill(code.join('\n'));
  await page.locator('#run').click();

  const lines = page.locator('#out .line');
  await expect(lines).toHaveCount(40);
  await expect(lines.last()).toHaveText('line 40');

  const scrolled = await page.evaluate(() => {
    const consoleEl = document.getElementById('console');
    return {
      top: consoleEl.scrollTop,
      scrollHeight: consoleEl.scrollHeight,
      clientHeight: consoleEl.clientHeight
    };
  });
  expect(scrolled.scrollHeight).toBeGreaterThan(scrolled.clientHeight);
  expect(scrolled.top).toBeGreaterThan(0);
});

test('resizes the panes with a pointer drag', async ({ page }) => {
  await page.goto('/');

  const before = await page.evaluate(() => document.getElementById('editor').getBoundingClientRect().height);
  const gutter = await page.locator('#gutter').boundingBox();

  await page.mouse.move(gutter.x + gutter.width / 2, gutter.y + gutter.height / 2);
  await page.mouse.down();
  await page.mouse.move(gutter.x + gutter.width / 2, gutter.y - 120, { steps: 5 });
  await page.mouse.up();

  const after = await page.evaluate(() => ({
    editor: document.getElementById('editor').getBoundingClientRect().height,
    consoleHeight: document.getElementById('console').getBoundingClientRect().height
  }));
  expect(after.editor).toBeLessThan(before - 50);
  expect(after.consoleHeight).toBeGreaterThan(0);
});
