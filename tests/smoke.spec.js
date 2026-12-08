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
  await expect(page.locator('#console-status')).toHaveAttribute('data-state', 'bad');
});

test('reports the run and clears the console without touching the code', async ({ page }) => {
  await page.goto('/');

  const code = ["console.log('one');", "console.warn('two');"].join('\n');
  await run(page, code.split('\n'));

  await expect(page.locator('#status-text')).toHaveText(/\d+ ms/);
  await expect(page.locator('#console-status')).toHaveAttribute('data-state', 'ok');
  await expect(page.locator('#console-count')).toHaveText('2 lines');

  await page.locator('#console-clear').click();

  await expect(page.locator('#out .line')).toHaveCount(0);
  await expect(page.locator('#code')).toHaveValue(code);
  await expect(page.locator('#status-text')).toHaveText('Ready');
  await expect(page.locator('#console-count')).toHaveText('0 lines');
});

test('lets the keyboard leave the editor with Escape', async ({ page }) => {
  await page.goto('/');
  await page.locator('#code').click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');

  await expect(page.locator('#console-clear')).toBeFocused();
});

test('opens the utilities menu from the keyboard and closes it with Escape', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tools').focus();
  await page.keyboard.press('Enter');

  await expect(page.locator('#tools-menu')).toBeVisible();
  await expect(page.locator('#share')).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#history')).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(page.locator('#tools-menu')).toBeHidden();
  await expect(page.locator('#tools')).toBeFocused();
});

test('closes the utilities menu when clicking outside it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tools').click();
  await expect(page.locator('#tools-menu')).toBeVisible();

  await page.locator('#editor').click();
  await expect(page.locator('#tools-menu')).toBeHidden();
});

test('keeps the project credit and GitHub link in the footer', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('#foot .foot-note')).toContainText('Zero dependencies');
  await expect(page.locator('#foot .foot-link')).toHaveAttribute('href', 'https://github.com/nightrunner91/riff');
});
