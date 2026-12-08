const { test, expect } = require('@playwright/test');

async function run(page, lines) {
  await page.locator('#code').fill(lines.join('\n'));
  await page.locator('#run').click();
}

test('runs a snippet and keeps the exact console order', async ({ page }) => {
  await page.goto('/');

  await run(page, [
    "console.log('sync 1');",
    "setTimeout(() => console.log('timer'), 0);",
    "Promise.resolve().then(() => console.log('microtask'));",
    "console.log('sync 2');"
  ]);

  await expect(page.locator('#out .line')).toHaveText([
    'sync 1',
    'sync 2',
    'microtask',
    'timer'
  ]);
});

test('maps a thrown error to the editor line', async ({ page }) => {
  await page.goto('/');

  await run(page, [
    "console.log('before');",
    '// the throw is on line 3',
    "throw new Error('boom');"
  ]);

  const lines = page.locator('#out .line');
  await expect(lines).toHaveCount(2);
  await expect(lines.nth(0)).toHaveText('before');

  const error = lines.nth(1);
  await expect(error).toHaveClass(/\berror\b/);
  await expect(error).toContainText('Error: boom');
  await expect(error).toContainText(/your-code:3:\d+/);
});
