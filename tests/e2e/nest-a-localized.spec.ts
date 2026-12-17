import { expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } });
test.setTimeout(150_000);

async function openMap(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('maleocare-intro', '1'));
  await page.goto('/habitat');
  await expect(page.locator('canvas')).toHaveCount(0);
}

async function enter(page: Page) {
  await page.getByRole('button', { name: /Explore the whole Nest Zone A/ }).click();
  const zone = page.getByRole('dialog', { name: /Nest Zone A habitat/ });
  await expect(zone).toBeVisible();
  await expect(zone.getByRole('button', { name: 'Back to Habitat Map' })).toBeFocused();
  await expect(zone.getByRole('button', { name: /Open CAM 01/ })).toBeVisible({ timeout: 60_000 });
  return zone;
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`Zone A fills the viewport and opens CAM 01 directly at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openMap(page);
    const overflow = () => page.evaluate(() => document.documentElement.style.overflow);
    const original = await overflow();
    const zone = await enter(page);
    await expect(zone.locator('canvas')).toHaveCount(1);
    expect(await zone.locator('canvas').boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    await expect(zone.locator('.nest-a-background')).toHaveCount(0);
    expect(await overflow()).toBe('hidden');
    await zone.getByRole('button', { name: 'Back to Habitat Map' }).click();
    await expect(zone).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(await overflow()).toBe(original);

    await enter(page);
    await expect(zone.locator('canvas')).toHaveCount(1);
    await zone.getByRole('button', { name: /Open CAM 01/ }).click();
    await expect(page).toHaveURL(/\/sites\/site-01\?.*from=nest-a/, { timeout: 45_000 });
    await expect(page.locator('.detail-feed')).toBeVisible();
    await page.getByRole('link', { name: /Back to Habitat Map/ }).click();
    await expect(page.getByRole('heading', { name: 'Sulawesi Maleo Habitat' })).toBeVisible();
    await expect(page.locator('.preview, dialog[open], canvas')).toHaveCount(0);
    expect(await overflow()).toBe(original);
  });
}

test('the camera trap follows resizing and opens by keyboard', async ({ page }) => {
  await openMap(page);
  const zone = await enter(page);
  const trap = zone.getByRole('button', { name: /Open CAM 01/ });
  const label = trap.getByText('CAM 01 — View Details');
  await expect(label).toHaveCSS('opacity', '0');
  await trap.hover();
  await expect(label).toHaveCSS('opacity', '1');
  await page.mouse.move(0, 0);
  await expect(label).toHaveCSS('opacity', '0');
  await page.keyboard.press('Tab');
  await expect(trap).toBeFocused();
  await expect(label).toHaveCSS('opacity', '1');
  const before = await trap.boundingBox();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(async () => (await trap.boundingBox())!.x).toBeLessThan(390);
  const after = await trap.boundingBox();
  expect(after!.x).toBeGreaterThan(260);
  expect(after!.x + after!.width).toBeLessThan(390);
  expect(after!.x).toBeLessThan(before!.x);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/sites\/site-01\?restore=1&from=nest-a/);
});

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  test('the mounted camera has a persistent label and a tappable target', async ({ page }) => {
    await openMap(page);
    await page.locator('.nest-area-hotspot').tap();
    const trap = page.locator('dialog').getByRole('button', { name: /Open CAM 01/ });
    await expect(trap).toBeVisible({ timeout: 60_000 });
    await expect(trap.getByText('CAM 01 — View Details')).toHaveCSS('opacity', '1');
    const target = await trap.boundingBox();
    expect(Math.min(target!.width, target!.height)).toBeGreaterThanOrEqual(44);
    await trap.tap();
    await expect(page.locator('.detail-feed')).toBeVisible({ timeout: 30_000 });
    await expect(page).toHaveURL(/\/sites\/site-01\?/);
  });
});

test('Zone A falls back to the illustration without WebGL and closes on Escape', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(target, canvas, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(target, canvas, args);
      },
    });
  });
  await openMap(page);
  const zone = await enter(page);
  await expect(zone.locator('.nest-a-background')).toBeVisible();
  await expect(zone.locator('canvas')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(zone).toHaveCount(0);
});

test('Zone A recovers from a lost WebGL context', async ({ page }) => {
  await openMap(page);
  const zone = await enter(page);
  await zone.locator('canvas').evaluate(canvas => {
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  });
  await expect(zone.locator('.nest-a-background')).toBeVisible();
  await expect(zone.locator('canvas')).toHaveCount(0);
});
