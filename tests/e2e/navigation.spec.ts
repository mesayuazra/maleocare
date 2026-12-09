import { expect, test } from '@playwright/test';

const cameraCases = [
  { id:'site-01', cam:'CAM 01', name:'Nest Zone A' },
  { id:'site-02', cam:'CAM 02', name:'Hatchery Zone' },
  { id:'site-03', cam:'CAM 03', name:'Nest Zone C' },
  { id:'site-04', cam:'CAM 04', name:'Post-Hatch Corridor' },
];

test('map preview opens the matching dedicated site and returns to map', async ({ page }) => {
  test.setTimeout(90_000);
  page.on('pageerror', (error) => console.error('Browser error:', error.message));
  for (const [index, site] of cameraCases.entries()) {
    await page.goto('/habitat');
    await page.waitForLoadState('networkidle');
    if (index === 0) await page.waitForTimeout(2700);
    await expect(page.locator('.map-art')).toHaveAttribute('src', /habitat-day\.png/);
    await expect(page.locator('.map-art')).toHaveJSProperty('complete', true);
    expect(await page.locator('.map-art').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole('button', { name: `Open ${site.cam}, ${site.name}` }).click();
    const previewBox = await page.locator('.preview').boundingBox();
    const mapBox = await page.locator('.terrain').boundingBox();
    expect(previewBox && mapBox && previewBox.y + previewBox.height).toBeLessThanOrEqual(mapBox!.y + mapBox!.height + 1);
    await expect(page.getByText(`${site.cam} — ${site.name}`).first()).toBeVisible();
    await page.getByRole('button', { name: 'Night (IR)' }).click();
    await expect(page.locator('.feed img')).toHaveAttribute('src', new RegExp(`cam${site.id.slice(-2)}-night\\.webp`));
    await expect.poll(() => page.locator('.feed img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Pan camera right' }).click();
    await page.getByRole('link', { name: /See Full Details/ }).click();
    await expect(page).toHaveURL(new RegExp(`/sites/${site.id}(?:\\?.*)?$`));
    console.log('detail URL:', page.url());
    await expect(page.getByRole('heading', { name: `${site.cam} — ${site.name}` })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Night (IR)' })).toHaveClass(/chosen/);
    await expect(page.locator('.detail-feed img')).toHaveAttribute('src', new RegExp(`cam${site.id.slice(-2)}-night\\.webp`));
    await expect(page.locator('.sample-note')).toContainText('Illustrative supplied still');
    const nightTransform = await page.locator('.detail-feed img').getAttribute('style');
    await page.getByRole('button', { name: 'Day' }).click();
    await expect(page.locator('.detail-feed img')).toHaveAttribute('src', new RegExp(`cam${site.id.slice(-2)}-day\\.webp`));
    await page.getByRole('button', { name: 'Night (IR)' }).click();
    await expect(page.locator('.detail-feed img')).toHaveAttribute('src', new RegExp(`cam${site.id.slice(-2)}-night\\.webp`));
    await page.getByRole('button', { name: 'Pan camera left' }).click();
    await expect(page.locator('.detail-feed img')).not.toHaveAttribute('style', nightTransform ?? '');
    await page.getByRole('link', { name: /Back to Habitat Map/ }).click();
    await expect(page.getByRole('heading', { name: 'Sulawesi Maleo Habitat' })).toBeVisible();
    await expect(page.getByRole('button', { name: `Open ${site.cam}, ${site.name}` })).toHaveClass(/selected/);
  }
});

test('direct site links open detail without the splash flow', async ({ page }) => {
  await page.goto('/sites/site-03');
  await expect(page.getByRole('heading', { name: 'CAM 03 — Nest Zone C' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Protect In Situ' })).toBeVisible();
});

test('map controls reset zoom and recent events select the correct case', async ({ page }) => {
  await page.goto('/habitat');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2700);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.locator('.map-world')).toHaveAttribute('style', /scale\(1\.12\)/);
  await page.getByRole('button', { name: 'Reset map view' }).click();
  await expect(page.locator('.map-world')).toHaveAttribute('style', /scale\(1\)/);
  await page.getByRole('button', { name: 'View All' }).click();
  await expect(page.getByRole('dialog', { name: /Recent Events/ })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(12);
  await page.getByRole('listitem').filter({ hasText: 'Nest activity detected' }).click();
  await expect(page.getByText('FOCUSED SITE RECORD')).toBeVisible();
  await expect(page.locator('.map-focus-card')).toContainText('Nest Zone C');
  await page.getByRole('button', { name: 'Clear site focus' }).click();
  await expect(page.locator('.map-focus-card')).toHaveCount(0);
});

test('header, history routing, independent predator alerts, and tracker details work', async ({ page }) => {
  await page.goto('/habitat');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2400);
  await expect(page.getByText('by Absolute Cinema')).toBeVisible();
  await expect(page.locator('.header-right button, .header-right [role="button"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /ML-002 observed at the coastal trail/ })).toBeVisible();
  await page.getByRole('button', { name: /ML-002 observed at the coastal trail/ }).click();
  await expect(page.getByRole('heading', { name: 'ML-002' })).toBeVisible();
  await expect(page.getByText('East forest corridor').first()).toBeVisible();
  await page.getByRole('button', { name: 'Close ML-002 information' }).click();

  await page.getByRole('button', { name: /Open monitor lizard sighting LIZ-OBS-001/ }).click();
  await expect(page.getByRole('heading', { name: 'Monitor Lizard Sighting' })).toBeVisible();
  await expect(page.locator('.predator-dialog-heading')).toContainText('LIZ-OBS-001');
  await expect(page.getByText('Nest Zone A edge', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Send Alert to Ranger' }).click();
  await expect(page.getByRole('button', { name: /Alert sent/ })).toBeDisabled();
  await expect(page.locator('.alert-recorded')).toContainText('No external message was sent');
  await page.getByRole('button', { name: 'Close predator sighting' }).click();
  await page.getByRole('button', { name: 'View All' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(13);
  await expect(page.getByRole('listitem').filter({ hasText: 'Ranger alert recorded' })).toBeVisible();
  await page.getByRole('listitem').filter({ hasText: 'LIZ-OBS-002' }).click();
  await expect(page.locator('.predator-dialog-heading')).toContainText('LIZ-OBS-002');
  await expect(page.getByText('South river edge', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Close predator sighting' }).click();
  await expect(page.locator('.patrol-route, .patrol-line, .patrol-legend')).toHaveCount(0);
  await expect(page.getByText('Patrol Route')).toHaveCount(0);
  await expect(page.getByText('Replay')).toHaveCount(0);
});

test('active Maleo replay paths move independently while Last Seen stays fixed', async ({ page }) => {
  await page.goto('/habitat');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2700);
  const position = async (id: string) => page.locator(`.tracker-marker[data-tracker-id="${id}"]`).evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return { x: rect.x, y: rect.y };
  });
  const before = await Promise.all(['ML-001', 'ML-002', 'ML-003'].map(position));
  await page.waitForTimeout(4000);
  const after = await Promise.all(['ML-001', 'ML-002', 'ML-003'].map(position));
  expect(Math.hypot(after[0].x - before[0].x, after[0].y - before[0].y)).toBeGreaterThan(8);
  expect(Math.hypot(after[1].x - before[1].x, after[1].y - before[1].y)).toBeGreaterThan(8);
  expect(Math.hypot(after[2].x - before[2].x, after[2].y - before[2].y)).toBeLessThan(1);
  await expect(page.locator('.tracker-marker')).toHaveCount(3);
  await expect(page.getByText('Replay')).toHaveCount(0);
  await expect(page.locator('.tracker-marker[data-tracker-id="ML-003"]')).toHaveAttribute('data-status', 'last-seen');
});
test('mobile map preview and full detail remain reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/habitat');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2700);
  await page.getByRole('button', { name: 'Open CAM 04, Post-Hatch Corridor' }).click();
  await expect(page.getByRole('link', { name: /See Full Details/ })).toBeVisible();
  await page.getByRole('link', { name: /See Full Details/ }).click();
  await expect(page.getByRole('heading', { name: 'CAM 04 — Post-Hatch Corridor' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Night (IR)' })).toBeVisible();
});
