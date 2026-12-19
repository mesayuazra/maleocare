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
  await expect(zone).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await expect(zone.getByRole('button')).toHaveCount(1);
  await expect(zone.locator('.nest-a-camera-hotspot, [aria-label*="CAM"]')).toHaveCount(0);
  return zone;
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`Zone A fills the viewport without camera controls at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openMap(page);
    const overflow = () => page.evaluate(() => document.documentElement.style.overflow);
    const original = await overflow();
    const marker = page.getByRole('button', { name: /Explore the whole Nest Zone A/ });
    // Wait for ResizeObserver to replace the server's inset placeholder.
    await expect(page.locator('.map-markers-layer')).toHaveAttribute('style', /width:/);
    await expect(page.locator('.map-art')).toHaveJSProperty('complete', true);
    await expect(marker).toBeVisible();
    if (viewport.width > 1000) {
      await page.getByRole('button', { name: 'Zoom in' }).click();
      await page.locator('.map-world').evaluate(async world => {
        await Promise.all(world.getAnimations().map(animation => animation.finished));
      });
    }
    const before = await marker.boundingBox();
    const zone = await enter(page);
    const focus = await zone.locator('[aria-hidden][style*="--push"]').evaluate(layer => {
      const [x, y] = getComputedStyle(layer).transformOrigin.split(' ').map(parseFloat);
      return [parseFloat(getComputedStyle(layer).left) + x, parseFloat(getComputedStyle(layer).top) + y];
    });
    expect(focus[0]).toBeCloseTo(before!.x + before!.width / 2, 0);
    expect(focus[1]).toBeCloseTo(before!.y + before!.height / 2, 0);
    await expect(zone.locator('canvas')).toHaveCount(1);
    expect(await zone.locator('canvas').boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    await expect(zone.locator('.nest-a-background')).toHaveCount(0);
    expect(await overflow()).toBe('hidden');
    await zone.getByRole('button', { name: 'Back to Habitat Map' }).click();
    await expect(zone).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(await overflow()).toBe(original);
    expect(await marker.boundingBox()).toEqual(before);

    await page.locator('.nest-zone-a b').click();
    await expect(zone).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
    await expect(zone.locator('canvas')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(zone).toHaveCount(0);
    expect(await overflow()).toBe(original);
  });
}

test('Zone A opens by keyboard and stays exploration-only after resizing', async ({ page }) => {
  await openMap(page);
  const marker = page.getByRole('button', { name: /Explore the whole Nest Zone A/ });
  await marker.focus();
  await page.keyboard.press('Enter');
  const zone = page.locator('dialog');
  await expect(zone).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(async () => (await zone.locator('canvas').boundingBox())!.width).toBe(390);
  await expect(zone.getByRole('button')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(zone).toHaveCount(0);
  await expect(marker).toBeFocused();
});

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  test('zone and camera are separate touch targets without motion', async ({ page }) => {
    await openMap(page);
    await page.getByRole('button', { name: /Explore the whole Nest Zone A/ }).tap();
    await expect(page.locator('dialog')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
    await expect(page.locator('dialog [style*="--push"]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Back to Habitat Map' }).tap();
    await page.getByRole('button', { name: 'Open CAM 01, Nest Zone A' }).tap();
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.getByRole('link', { name: 'See Full Details' }).tap();
    await expect(page).toHaveURL(/\/sites\/site-01\?/, { timeout: 30_000 });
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
