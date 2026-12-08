const { test, expect } = require('@playwright/test');

async function run(page, code) {
  await page.locator('#code').fill(code);
  await page.locator('#run').click();
}

test('expands a 200-key object instead of dumping it as one line', async ({ page }) => {
  await page.goto('/');

  await run(page, [
    'const big = {};',
    "for (let i = 0; i < 200; i++) big['key' + i] = i;",
    'console.log(big);'
  ].join('\n'));

  const line = page.locator('#out .line').last();
  await expect(line).toHaveClass(/has-tree/);
  await expect(line.locator('.entry')).toHaveCount(0);
  await expect(line).not.toContainText('key199');

  await line.locator('.toggle').click();

  await expect(line.locator('.node-kids')).toBeVisible();
  const entries = line.locator('.entry');
  await expect(entries).toHaveCount(200);
  await expect(entries.last()).toContainText('key199');
});

test('shows an array of objects as a table', async ({ page }) => {
  await page.goto('/');

  await run(page, "console.table([{ name: 'Ada', age: 36 }, { name: 'Lin', age: 41 }]);");

  const table = page.locator('#out .vtable');
  await expect(table).toBeVisible();
  await expect(table.locator('th')).toHaveText(['(index)', 'name', 'age']);
  await expect(table.locator('tbody tr')).toHaveCount(2);
  await expect(table.locator('tbody tr').first()).toContainText('Ada');
});

test('offers a table toggle for a logged array of objects', async ({ page }) => {
  await page.goto('/');

  await run(page, "console.log([{ a: 1, b: 'x' }, { a: 2, b: 'y' }]);");

  await page.locator('#out .mini').click();

  const table = page.locator('#out .vtable');
  await expect(table).toBeVisible();
  await expect(table.locator('th')).toHaveText(['(index)', 'a', 'b']);
  await expect(table.locator('tbody tr')).toHaveCount(2);
});

test('updates a promise inside the inspector when it settles', async ({ page }) => {
  await page.goto('/');

  await run(page, [
    "console.log(Promise.resolve({ ok: true }));",
    'await new Promise((resolve) => setTimeout(resolve, 200));'
  ].join('\n'));

  const line = page.locator('#out .line').first();
  await expect(line).toContainText('Promise {<fulfilled>:');
  await expect(line).toContainText('ok: true');
});

test('copies one value without copying the whole line', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');

  await run(page, "console.log({ name: 'Ada', age: 36 });");

  const copy = page.locator('#out .entry').first().locator('.copy');
  await copy.click({ force: true });

  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe('Ada');
});
