const fs = require('node:fs');
const { test, expect } = require('@playwright/test');
const { openTools } = require('./helpers');

async function run(page, code) {
  await page.locator('#code').fill(code);
  await page.locator('#run').click();
}

test('downloads the buffer as a .js file without a server round-trip', async ({ page }) => {
  await page.goto('/');

  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const code = "console.log('download me');\n";
  await page.locator('#code').fill(code);

  const requests = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('blob:')) requests.push(request.url());
  });

  await openTools(page);
  await page.locator('#export').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#export-download').click()
  ]);

  expect(download.suggestedFilename()).toMatch(/^snippet-\d{8}-\d{6}\.js$/);
  expect(fs.readFileSync(await download.path(), 'utf8')).toBe(code);
  await expect(page.locator('#export-download')).toHaveText('Downloaded');
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});

test('copies the console output as plain text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');

  await run(page, [
    "console.log('first');",
    "console.warn('second');",
    "console.log({ name: 'Ada' });"
  ].join('\n'));
  await expect(page.locator('#out .line')).toHaveCount(3);

  await openTools(page);
  await page.locator('#export').click();
  await page.locator('#export-copy').click();
  await expect(page.locator('#export-copy')).toHaveText('Copied');

  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe('first\nsecond\n{ name: "Ada" }');
});

test('copies the truncation notice together with the kept lines', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');

  await run(page, 'for (let i = 0; i < 1005; i++) console.log(i);');
  await expect(page.locator('#out .line.info')).toHaveText('output truncated: 5 lines dropped');

  await openTools(page);
  await page.locator('#export').click();
  await page.locator('#export-copy').click();
  await expect(page.locator('#export-copy')).toHaveText('Copied');

  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const lines = copied.split('\n');
  expect(lines).toHaveLength(1001);
  expect(lines[0]).toBe('0');
  expect(lines[999]).toBe('999');
  expect(lines[1000]).toBe('output truncated: 5 lines dropped');
});
