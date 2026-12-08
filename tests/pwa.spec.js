const { test, expect } = require('@playwright/test');

test.describe('installable offline shell', () => {
  test('manifest exposes install metadata and real icons', async ({ page, context }) => {
    await page.goto('/');

    const href = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(href).toBeTruthy();

    const cdp = await context.newCDPSession(page);
    const appManifest = await cdp.send('Page.getAppManifest');
    expect(appManifest.errors).toEqual([]);
    expect(JSON.parse(appManifest.data).name).toContain('Riff');

    const manifest = await page.evaluate(async (url) => {
      const response = await fetch(url);
      return { ok: response.ok, body: await response.json() };
    }, href);
    expect(manifest.ok).toBe(true);
    expect(manifest.body.name).toContain('Riff');
    expect(manifest.body.display).toBe('standalone');
    expect(manifest.body.start_url).toBeTruthy();
    expect(manifest.body.theme_color).toBe('#0d0f0c');

    const icons = await page.evaluate(async (url) => {
      const body = await (await fetch(url)).json();
      const base = new URL(url, location.href);
      return Promise.all(body.icons.map((icon) => new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve({
          src: icon.src,
          purpose: icon.purpose,
          width: image.naturalWidth,
          height: image.naturalHeight
        });
        image.onerror = () => resolve({ src: icon.src, purpose: icon.purpose, width: 0, height: 0 });
        image.src = new URL(icon.src, base).href;
      })));
    }, href);

    expect(icons).toEqual(expect.arrayContaining([
      expect.objectContaining({ width: 192, height: 192 }),
      expect.objectContaining({ width: 512, height: 512, purpose: 'maskable' })
    ]));
    expect(icons.every((icon) => icon.width > 0 && icon.height > 0)).toBe(true);
  });

  test('reloads and runs code with the network disabled', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const name = keys.find((key) => key.startsWith('riff-'));
      if (!name) return [];
      const cache = await caches.open(name);
      return (await cache.keys()).map((request) => new URL(request.url).pathname);
    });
    expect(cached).toEqual(expect.arrayContaining(['/', '/index.html', '/manifest.webmanifest']));

    const cdp = await context.newCDPSession(page);
    const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
    expect(installabilityErrors).toEqual([]);

    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('#code')).toBeVisible();
    expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await page.locator('#code').fill('console.log("offline", 1 + 1)');
    await page.locator('#run').click();
    await expect(page.locator('#out')).toContainText('offline 2');
    await context.setOffline(false);
  });
});
