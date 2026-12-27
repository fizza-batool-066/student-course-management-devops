// Saves a screenshot of the SonarQube project overview.
const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  await page.goto('http://localhost:9000/sessions/new');
  await page.locator('#login-input').fill('admin');
  await page.locator('#password-input').fill(process.env.SONAR_ADMIN_PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.startsWith('/sessions'));
  await page.goto('http://localhost:9000/dashboard?id=student-course-management&codeScope=overall');
  await page.waitForTimeout(8000);
  await page.screenshot({ path: 'screenshots/sonarqube.png', fullPage: true });
  await browser.close();
})();
