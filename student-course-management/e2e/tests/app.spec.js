const { test, expect } = require('@playwright/test');

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'admin@scms.edu';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;

// Unique per run, so the tests can run again against the same database.
const run = Date.now();

async function login(page, email, password) {
  await page.goto('/login');
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
}

async function loginAsAdmin(page) {
  await login(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  await expect(page).toHaveURL(/\/dashboard/);
}

test.beforeAll(() => {
  if (!ADMIN_PASSWORD) throw new Error('Set E2E_ADMIN_PASSWORD to the seeded admin password.');
});

test('wrong password is rejected', async ({ page }) => {
  await login(page, ADMIN_EMAIL, `${ADMIN_PASSWORD}-wrong`);
  await expect(page.getByText(/invalid/i)).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test('admin can log in and log out', async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login/);
});

test('admin can add a student and find it in the list', async ({ page }) => {
  const name = `E2E Student ${run}`;
  await loginAsAdmin(page);
  await page.goto('/students');
  await page.getByRole('button', { name: 'Add Student' }).first().click();

  const dialog = page.getByRole('dialog');
  await dialog.locator('#student-name').fill(name);
  await dialog.locator('#student-email').fill(`student${run}@scms.edu`);
  await dialog.locator('#student-department').fill('Computer Science');
  await dialog.locator('#student-semester').fill('5');
  await dialog.getByRole('button', { name: 'Add Student' }).click();

  await expect(page.getByText('Student added successfully')).toBeVisible();
  await page.getByPlaceholder(/search students/i).fill(name);
  await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible();
  await page.screenshot({ path: 'screenshots/student-added.png', fullPage: true });
});

test('admin can add a course', async ({ page }) => {
  const course = `E2E Course ${run}`;
  await loginAsAdmin(page);
  await page.goto('/courses');
  await page.getByRole('button', { name: 'Add Course' }).first().click();

  const dialog = page.getByRole('dialog');
  await dialog.locator('#course-name').fill(course);
  await dialog.locator('#course-teacher').fill('Dr. Test');
  await dialog.locator('#course-credits').fill('3');
  await dialog.getByRole('button', { name: 'Add Course' }).click();

  await expect(page.getByText('Course created successfully')).toBeVisible();
  await expect(page.getByText(course)).toBeVisible();
  await page.screenshot({ path: 'screenshots/course-added.png', fullPage: true });
});

test('new student can register and enroll in a course', async ({ page }) => {
  const password = `E2e!${run}`;
  await page.goto('/register');
  await page.locator('#reg-name').fill(`E2E Learner ${run}`);
  await page.locator('#reg-email').fill(`learner${run}@scms.edu`);
  await page.locator('#reg-password').fill(password);
  await page.locator('#reg-confirm').fill(password);
  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.goto('/courses');
  await page.getByRole('button', { name: 'Enroll' }).first().click();
  await expect(page.getByText('Successfully enrolled in course!')).toBeVisible();
  await page.screenshot({ path: 'screenshots/enrolled.png', fullPage: true });
});
