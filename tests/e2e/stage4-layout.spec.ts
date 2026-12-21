import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const screenshots = 'artifacts/screenshots/stage4';
const viewports = [
  { width: 1366, height: 768, name: '1366x768' },
  { width: 1440, height: 900, name: '1440x900' },
  { width: 1920, height: 1080, name: '1920x1080' },
];
const cameras = [
  { siteId: 'site-01', name: 'CAM 01', siteName: 'Nest Zone A' }, { siteId: 'site-02', name: 'CAM 02', siteName: 'Hatchery Zone' },
  { siteId: 'site-03', name: 'CAM 03', siteName: 'Nest Zone C' }, { siteId: 'site-04', name: 'CAM 04', siteName: 'Post-Hatch Corridor' },
];

test('homepage fits target laptop viewports and map labels stay separated', async ({ page }) => {
  test.setTimeout(120_000);
  mkdirSync(screenshots, { recursive: true });
  await page.addInitScript(() => sessionStorage.setItem('maleocare-intro', '1'));
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/habitat');
    await expect(page.getByRole('heading', { name: 'Sulawesi Maleo Habitat' })).toBeVisible();
    const layout = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, viewportHeight: window.innerHeight }));
    expect(layout.width, `${viewport.name} homepage horizontal overflow`).toBeLessThanOrEqual(viewport.width);
    expect(layout.height, `${viewport.name} homepage vertical overflow`).toBeLessThanOrEqual(layout.viewportHeight + 2);
    for (const camera of cameras) {
      await expect(page.getByRole('button', { name: `Open ${camera.name}, ${camera.siteName}` })).toBeVisible();
    }

    const labels = await page.locator('.tracker-label, .site-pin-label, .predator-label, .nest-zone b, .hatchery b').evaluateAll((nodes) => nodes.map((node) => {
      const rect = node.getBoundingClientRect();
      return { name: node.textContent?.trim() ?? '', left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    }).filter((rect) => rect.right > 0 && rect.left < window.innerWidth && rect.bottom > 0 && rect.top < window.innerHeight));
    for (let first = 0; first < labels.length; first += 1) {
      for (let second = first + 1; second < labels.length; second += 1) {
        const a = labels[first];
        const b = labels[second];
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        expect(overlapX > 3 && overlapY > 3, `${viewport.name}: “${a.name}” overlaps “${b.name}”`).toBe(false);
      }
    }
    await page.screenshot({ path: `${screenshots}/homepage-${viewport.name}.png` });

    if (viewport.width === 1440) {
      await page.getByRole('button', { name: 'View All' }).click();
      await expect(page.getByRole('dialog', { name: /Recent Events/ })).toBeVisible();
      await page.screenshot({ path: `${screenshots}/recent-events-${viewport.name}.png` });
      await page.keyboard.press('Escape');
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/habitat');
  const mobileHomeWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(mobileHomeWidth, 'mobile homepage horizontal overflow').toBeLessThanOrEqual(390);
  await page.screenshot({ path: `${screenshots}/homepage-mobile-390x844.png`, fullPage: true });
  expect(errors, 'homepage runtime errors').toEqual([]);
});

test('four camera pages fit laptop viewports and show case-specific timelines', async ({ page }) => {
  test.setTimeout(120_000);
  mkdirSync(screenshots, { recursive: true });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const camera of cameras) {
      await page.goto(`/sites/${camera.siteId}`);
      await expect(page.getByRole('heading', { name: new RegExp(camera.name) })).toBeVisible();
      await expect(page.locator('.timeline-card')).toBeVisible();
      const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, viewportHeight: window.innerHeight }));
      expect(dimensions.width, `${camera.name} ${viewport.name} horizontal overflow`).toBeLessThanOrEqual(viewport.width);
      expect(dimensions.height, `${camera.name} ${viewport.name} vertical overflow`).toBeLessThanOrEqual(dimensions.viewportHeight + 12);
      if (camera.siteId === 'site-04') {
        const sideBySide = await page.locator('.timeline-card').evaluate((timeline) => {
          const predator = document.querySelector('.predator-watch')!.getBoundingClientRect();
          const rect = timeline.getBoundingClientRect();
          return Math.abs(rect.top - predator.top) < 4 && rect.right < predator.left;
        });
        expect(sideBySide, `CAM 04 timeline and predator watch side by side at ${viewport.name}`).toBe(true);
        await page.screenshot({ path: `${screenshots}/cam04-two-column-${viewport.name}.png` });
      }
      if (viewport.width === 1440) await page.screenshot({ path: `${screenshots}/${camera.name.toLowerCase().replace(' ', '-')}-${viewport.name}.png` });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sites/site-04');
  const mobileDetail = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, viewportHeight: window.innerHeight }));
  expect(mobileDetail.width, 'mobile CAM 04 horizontal overflow').toBeLessThanOrEqual(390);
  expect(mobileDetail.height, 'mobile CAM 04 should stack and allow normal vertical reading').toBeGreaterThan(mobileDetail.viewportHeight);
  await page.screenshot({ path: `${screenshots}/cam04-mobile-390x844.png`, fullPage: true });
  expect(errors, 'camera detail runtime errors').toEqual([]);
});

test('CAM 04 predator watch opens the matching observation and infrared controls still work', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sites/site-04');
  await page.getByRole('button', { name: /Open predator sighting LIZ-OBS-001/ }).click();
  await expect(page.locator('.predator-dialog-heading')).toContainText('LIZ-OBS-001');
  await page.getByRole('button', { name: 'Close predator sighting' }).click();
  await page.getByRole('button', { name: 'Night (IR)' }).click();
  await expect(page.locator('.detail-feed [data-zone-feed]')).toHaveAttribute('data-ir', 'true');
  const before = await page.locator('.detail-feed [data-zone-feed]').getAttribute('style');
  await page.getByRole('button', { name: 'Pan camera right' }).click();
  await expect(page.locator('.detail-feed [data-zone-feed]')).not.toHaveAttribute('style', before ?? '');
});
