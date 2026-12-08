const { test, expect } = require('@playwright/test');
const { openTools } = require('./helpers');

async function saveSnippet(page, name) {
  await openTools(page);
  await page.locator('#snippets').click();
  await page.locator('#snippet-save').click();
  await page.locator('#snippet-name').fill(name);
  await page.locator('#name-confirm').click();
  await page.locator('#snippets-close').click();
}

test('keeps named snippets after a reload and opens them without touching the buffer', async ({ page }) => {
  await page.goto('/');

  await page.locator('#code').fill("console.log('saved snippet');");
  await saveSnippet(page, 'Alpha');
  await expect(page.locator('#snippets')).toHaveText('Snippets (1)');

  await page.locator('#code').fill("console.log('current buffer');");
  await page.reload();

  await expect(page.locator('#code')).toHaveValue("console.log('current buffer');");
  await expect(page.locator('#snippets')).toHaveText('Snippets (1)');

  await openTools(page);
  await page.locator('#snippets').click();
  await expect(page.locator('#snippet-list .name')).toHaveText(['Alpha']);
  await page.locator('#snippet-list .open').click();

  await expect(page.locator('#code')).toHaveValue("console.log('saved snippet');");
  expect(await page.evaluate(() => localStorage.getItem('riff.code'))).toBe("console.log('current buffer');");

  await page.reload();
  await expect(page.locator('#code')).toHaveValue("console.log('current buffer');");
});

test('renames and deletes snippets without touching the buffer', async ({ page }) => {
  await page.goto('/');

  await page.locator('#code').fill("console.log('alpha');");
  await saveSnippet(page, 'Alpha');
  await page.locator('#code').fill("console.log('beta');");
  await saveSnippet(page, 'Beta');
  await expect(page.locator('#snippets')).toHaveText('Snippets (2)');

  await page.locator('#code').fill("console.log('buffer');");

  await openTools(page);
  await page.locator('#snippets').click();
  await expect(page.locator('#snippet-list .name')).toHaveText(['Beta', 'Alpha']);

  await page.locator('#snippet-list li', { hasText: 'Alpha' }).locator('.snip-rename').click();
  await page.locator('#snippet-name').fill('Gamma');
  await page.locator('#name-confirm').click();

  await expect(page.locator('#snippet-list .name')).toHaveText(['Beta', 'Gamma']);
  await expect(page.locator('#name-modal')).toBeHidden();

  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#snippet-list li', { hasText: 'Beta' }).locator('.snip-delete').click();

  await expect(page.locator('#snippet-list .name')).toHaveText(['Gamma']);
  await expect(page.locator('#snippets')).toHaveText('Snippets (1)');
  expect(await page.evaluate(() => localStorage.getItem('riff.code'))).toBe("console.log('buffer');");

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('riff.snippets')));
  expect(stored.map((entry) => entry.name)).toEqual(['Gamma']);
  expect(stored[0].code).toBe("console.log('alpha');");
});
