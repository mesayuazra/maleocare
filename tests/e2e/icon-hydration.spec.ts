import { expect, test } from '@playwright/test';

test('overview and camera icons survive hydration and reloads', async ({ page }) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (/hydrat|didn't match/i.test(message.text())) errors.push(message.text());
  });
  await page.addInitScript(() => sessionStorage.setItem('maleocare-intro', '1'));
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const path of ['/habitat', '/habitat', '/sites/site-01', '/sites/site-02', '/sites/site-03', '/sites/site-04']) {
    const overview = path === '/habitat';
    const response = await page.goto(overview ? path : path + '?viewNight=1', { waitUntil: 'domcontentloaded' });
    const selector = overview ? '.stats svg, .legend svg' : '.summary-card svg, .review-stack .card-icon svg';
    if (overview) {
      await expect(page.locator('.map-markers-layer')).toHaveCSS('visibility', 'visible', { timeout: 60_000 });
      await page.getByRole('button', { name: 'Zoom in' }).click();
      await expect(page.locator('.map-world')).toHaveAttribute('style', /scale\(1\.12\)/);
    } else {
      // Query restoration runs after hydration, independently of WebGL loading.
      await expect(page.locator('.detail-feed')).toHaveClass(/\bir\b/, { timeout: 60_000 });
    }
    const icons = await page.evaluate(({ html, selector }) => {
      const server = new DOMParser().parseFromString(html, 'text/html');
      const symbols = (doc: Document) => Array.from(doc.querySelectorAll(selector), svg => ({
        motif: svg.getAttribute('data-motif'),
        gradients: Array.from(svg.querySelectorAll('linearGradient'), gradient => gradient.id),
      }));
      return { initial: symbols(server), hydrated: symbols(document) };
    }, { html: await response!.text(), selector });
    expect(icons.hydrated).toEqual(icons.initial);
    expect(icons.hydrated).toHaveLength(overview ? 10 : 8);
    expect(icons.hydrated.every(icon => icon.motif)).toBe(true);
    if (overview) {
      expect(icons.hydrated.slice(4).map(icon => icon.motif)).toEqual([
        'adult', 'warning', 'nest', 'camera', 'hatchery', 'forest',
      ]);
    }
    expect(errors).toEqual([]);
  }
});
