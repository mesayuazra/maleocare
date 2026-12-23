import { expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } });
test.setTimeout(150_000);

async function overview(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('maleocare-intro', '1'));
  await page.goto('/habitat');
  await expect(page.locator('.map-art')).toHaveAttribute('src', /\/assets\/maps\/habitat-panorama-3000x941\.png$/);
  await page.locator('.map-art').evaluate((img: HTMLImageElement) => img.decode());
  await expect(page.locator('canvas')).toHaveCount(0);
  const entry = page.getByRole('button', { name: /Explore the whole Nest Zone C/ });
  await expect(entry).toBeVisible();
  return entry;
}

async function riverside(page: Page) {
  const scene = page.getByRole('dialog', { name: /Nest Zone C habitat/ });
  await expect(scene).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await expect(scene.getByRole('button')).toHaveCount(1);
  await expect(scene.getByText('Nest Zone C', { exact: true })).toBeVisible();
  await expect(scene.getByRole('button', { name: 'Back to Habitat Map' })).toBeFocused();
  await expect(scene.locator('a, [aria-label*="CAM"]')).toHaveCount(0);
  return scene;
}

test('riverside clearing and label zoom from the same panoramic anchor and return cleanly', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const entry = await overview(page);
  const overflow = () => page.evaluate(() => document.documentElement.style.overflow);
  const initialOverflow = await overflow();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.mouse.move(530, 390);
  await page.mouse.down();
  await page.mouse.move(583, 405, { steps: 5 });
  await page.mouse.up();
  const world = page.locator('.map-world');
  await world.evaluate(async el => { await Promise.all(el.getAnimations().map(a => a.finished)); });
  const original = await world.getAttribute('style');
  const box = (await entry.boundingBox())!;
  for (const target of [entry, entry.locator('b')]) {
    await target.click();
    const scene = await riverside(page);
    await expect(page.locator('canvas')).toHaveCount(1);
    expect(await scene.locator('canvas').boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() });
    const origin = await scene.locator('[style*="--push"]').evaluate(el => {
      const style = getComputedStyle(el);
      const [x, y] = style.transformOrigin.split(' ').map(parseFloat);
      return [parseFloat(style.left) + x, parseFloat(style.top) + y];
    });
    expect(origin[0]).toBeCloseTo(box.x + box.width / 2, 0);
    expect(origin[1]).toBeCloseTo(box.y + box.height / 2, 0);
    await scene.getByRole('button').click();
    await expect(scene).toHaveCount(0);
    await expect(page.locator('canvas, dialog[open]')).toHaveCount(0);
    await expect(entry).toBeFocused();
    expect(await overflow()).toBe(initialOverflow);
    expect(await world.getAttribute('style')).toBe(original);
  }
});

test.describe('mobile reduced motion', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
  test('touch exploration stays separate from CAM 03 monitoring', async ({ page }) => {
    const entry = await overview(page);
    await entry.tap();
    const scene = await riverside(page);
    await expect(scene.locator('[style*="--push"]')).toHaveCount(0);
    expect(await scene.locator('canvas').boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() });
    await scene.getByRole('button').tap();
    await expect(scene).toHaveCount(0);
    await page.getByRole('button', { name: 'Open CAM 03, Nest Zone C' }).tap();
    await expect(page.locator('canvas, dialog[open]')).toHaveCount(0);
    await page.getByRole('dialog', { name: 'CAM 03 camera preview' }).getByRole('link', { name: 'See Full Details' }).tap();
    await expect(page).toHaveURL(/\/sites\/site-03/, { timeout: 30000 });
    await expect(page.getByRole('heading', { name: /CAM 03.*Nest Zone C/ })).toBeVisible();
  });
});

test('keyboard entry without WebGL displays the approved still and Escape restores focus', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(target, canvas, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(target, canvas, args);
      },
    });
  });
  const entry = await overview(page);
  await entry.press('Enter');
  const scene = await riverside(page);
  await expect(scene.locator('img')).toHaveAttribute('src', /\/assets\/zones\/nest-c-still\.webp$/);
  await expect(scene.locator('canvas')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(scene).toHaveCount(0);
  await expect(entry).toBeFocused();
});
