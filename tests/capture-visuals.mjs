import { chromium } from '@playwright/test';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const splash = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await splash.addInitScript(() => {
  const originalTimeout = window.setTimeout.bind(window);
  window.setTimeout = (callback, delay = 0, ...args) =>
    originalTimeout(callback, delay >= 2000 ? 60000 : delay, ...args);
});
await splash.goto('http://127.0.0.1:3000/habitat');
await splash.locator('.splash').waitFor({ state: 'visible' });
await splash.screenshot({ path: 'artifacts/screenshots/splash-circle.png' });
await splash.close();

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await desktop.addInitScript(() => sessionStorage.setItem('maleocare-intro', '1'));
await desktop.goto('http://127.0.0.1:3000/habitat');
await desktop.screenshot({ path: 'artifacts/screenshots/habitat-desktop-1440x900.png' });
await desktop.getByRole('button', { name: 'Open CAM 03, Nest Zone C' }).click();
await desktop.screenshot({ path: 'artifacts/screenshots/camera-preview-desktop.png' });
await desktop.getByRole('link', { name: /See Full Details/ }).click();
await desktop.waitForURL(/\/sites\/site-03/);
await desktop.screenshot({ path: 'artifacts/screenshots/site-detail-desktop.png', fullPage: true });
await desktop.close();

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await mobile.addInitScript(() => sessionStorage.setItem('maleocare-intro', '1'));
await mobile.goto('http://127.0.0.1:3000/habitat');
await mobile.locator('.terrain').waitFor({ state: 'visible' });
await mobile.screenshot({ path: 'artifacts/screenshots/habitat-mobile-390x844.png', fullPage: true });
await browser.close();
