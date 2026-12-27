// Saves screenshots of the monitoring tools. Usage: node scripts/monitoring-shots.js <label>
const { chromium } = require('@playwright/test');

const label = process.argv[2] || 'up';
const pages = {
  'prometheus-targets': 'http://localhost:9090/targets',
  'prometheus-alerts': 'http://localhost:9090/alerts',
  alertmanager: 'http://localhost:9093/#/alerts',
  grafana: 'http://localhost:3001/d/scms-overview?from=now-10m&to=now&kiosk',
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1500 } });
  await page.goto('http://localhost:3001/login');
  await page.locator('input[name="user"]').fill('admin');
  await page.locator('input[name="password"]').fill(process.env.GRAFANA_ADMIN_PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.endsWith('/login'));

  for (const [name, url] of Object.entries(pages)) {
    await page.goto(url);
    await page.waitForTimeout(6000);
    await page.screenshot({ path: `screenshots/${name}-${label}.png`, fullPage: true });
  }
  await browser.close();
})();
