import { expect, test } from '@playwright/test';

const cameraCases = [
  { id:'site-01', cam:'CAM 01', name:'Nest Zone A' },
  { id:'site-02', cam:'CAM 02', name:'Hatchery Zone' },
  { id:'site-03', cam:'CAM 03', name:'Nest Zone C' },
  { id:'site-04', cam:'CAM 04', name:'Post-Hatch Corridor' },
];

test('map marker opens the matching site via camera preview and returns to map', async ({ page }) => {
  test.setTimeout(180_000);
  page.on('pageerror', (error) => console.error('Browser error:', error.message));
  for (const [index, site] of cameraCases.entries()) {
    await page.goto('/habitat');
    await page.waitForLoadState('networkidle');
    if (index === 0) await page.waitForTimeout(2700);
    await expect(page.locator('.map-art')).toHaveAttribute('src', /habitat-panorama\.png/);
    await expect(page.locator('.map-art')).toHaveJSProperty('complete', true);
    expect(await page.locator('.map-art').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole('button', { name: `Open ${site.cam}, ${site.name}` }).click();
    const preview = page.getByRole('dialog', { name: site.cam + ' camera preview' });
    await expect(preview).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(preview.locator('.preview-rows p')).toHaveCount(2);
    await preview.getByRole('link', { name: 'See Full Details' }).click();
    const animated = site.id === 'site-01';
    const stillNumber = site.id.slice(-2);
    await expect(page).toHaveURL(new RegExp(`/sites/${site.id}(?:\\?.*)?$`), { timeout: 30_000 });
    await expect(page.getByRole('heading', { name: `${site.cam} — ${site.name}` })).toBeVisible();
    const detail = page.locator('.detail-feed');
    const detailScene = detail.locator('.nest-a-scene-camera');
    const detailMotion = animated ? detailScene.locator('.nest-a-scene-world') : detail.locator(':scope > img');
    const checkDetailMode = async (night: boolean) => {
      await expect(detail.getByRole('button', { name: night ? 'Night (IR)' : 'Day' })).toHaveAttribute('aria-pressed', 'true');
      if (animated) {
        if (night) await expect(detailScene).toHaveClass(/nest-a-scene-ir/);
        else await expect(detailScene).not.toHaveClass(/nest-a-scene-ir/);
        await expect(detailScene.locator('.nest-a-background')).toHaveAttribute('src', '/assets/zones/nest-a/background.png');
      } else {
        await expect(detailMotion).toHaveAttribute('src', new RegExp(`cam${stillNumber}-${night ? 'night' : 'day'}\\.webp`));
      }
    };
    await checkDetailMode(false);
    await page.getByRole('button', { name: 'Night (IR)' }).click();
    await checkDetailMode(true);
    await expect(page.getByRole('button', { name: 'Night (IR)' })).toHaveClass(/chosen/);
    const nightImage = animated ? detailScene.locator('.nest-a-background') : detailMotion;
    await expect.poll(() => nightImage.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Pan camera right' }).click();
    if (animated) await expect(detail.getByText('ANIMATED SAMPLE · NOT LIVE FOOTAGE', { exact: true })).toBeVisible();
    else await expect(detail.getByText('SAMPLE STILL', { exact: true })).toBeVisible();
    await expect(detailMotion).toHaveAttribute('style', animated ? /translateX\(-3%\)/ : /translateX\(2%\)/);
    await page.getByRole('button', { name: 'Day' }).click();
    await checkDetailMode(false);
    await page.getByRole('button', { name: 'Night (IR)' }).click();
    await checkDetailMode(true);
    await page.getByRole('button', { name: 'Pan camera left' }).click();
    await expect(detailMotion).toHaveAttribute('style', /translateX\(0%\)/);
    await page.getByRole('link', { name: /Back to Habitat Map/ }).click();
    await expect(page.getByRole('heading', { name: 'Sulawesi Maleo Habitat' })).toBeVisible({ timeout: 30_000 });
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
test('keyboard activation of a camera marker opens preview without entering the zone', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('maleocare-intro', '1'));
  await page.goto('/habitat');
  const marker = page.getByRole('button', { name: 'Open CAM 01, Nest Zone A' });
  await marker.hover();
  await expect(page.locator('.preview')).toHaveCount(0);
  await marker.focus();
  await expect(marker).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Close preview' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(marker).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: 'See Full Details' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/sites\/site-01\?restore=1&selected=site-01/);
  await expect(page.locator('.preview, dialog[open]')).toHaveCount(0);
});

test('mobile camera marker opens full details via preview', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/habitat');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2700);
  await page.getByRole('button', { name: 'Open CAM 04, Post-Hatch Corridor' }).click();
  await page.getByRole('link', { name: 'See Full Details' }).click();
  await expect(page.getByRole('heading', { name: 'CAM 04 — Post-Hatch Corridor' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Night (IR)' })).toBeVisible();
});
