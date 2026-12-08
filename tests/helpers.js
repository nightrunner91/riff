const { expect } = require('@playwright/test');

/* Utility actions live behind one menu button, so tests open it before
   clicking a menu item. */
async function openTools(page) {
  if (await page.locator('#tools-menu').isVisible()) return;
  await page.locator('#tools').click();
  await expect(page.locator('#tools-menu')).toBeVisible();
}

module.exports = { openTools };
