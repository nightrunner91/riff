const { test, expect } = require('@playwright/test');
const { openTools } = require('./helpers');

async function run(page, code) {
  await page.locator('#code').fill(code);
  await page.locator('#run').click();
}

test('restores a previous run after a reload', async ({ page }) => {
  await page.goto('/');

  await run(page, "console.log('first run');");
  await expect(page.locator('#out .line')).toHaveText(['first run']);
  await expect(page.locator('#history')).toHaveText('History (1)');

  await page.reload();
  await expect(page.locator('#history')).toHaveText('History (1)');
  await expect(page.locator('#out .line')).toHaveCount(0);

  await openTools(page);
  await page.locator('#history').click();
  await expect(page.locator('#history-list button')).toHaveCount(1);
  await page.locator('#history-list button').first().click();

  await expect(page.locator('#code')).toHaveValue("console.log('first run');");
  await expect(page.locator('#out .line')).toHaveText(['first run']);
});

test('keeps only the last 20 runs', async ({ page }) => {
  await page.goto('/');

  for (let i = 1; i <= 21; i += 1) {
    await run(page, `console.log('run ${i}');`);
    await expect(page.locator('#history')).toHaveText(`History (${Math.min(i, 20)})`);
  }

  await openTools(page);
  await page.locator('#history').click();

  const items = page.locator('#history-list button');
  await expect(items).toHaveCount(20);
  await expect(items.first()).toContainText("run 21");
  await expect(items.last()).toContainText("run 2");

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('riff.history')).length);
  expect(stored).toBe(20);
});
