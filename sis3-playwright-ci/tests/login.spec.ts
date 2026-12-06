import { test, expect } from '@playwright/test';

// Public demo account of the Toolshop site. Can be overridden by CI secrets.
const EMAIL = process.env.USER_EMAIL || 'customer@practicesoftwaretesting.com';
const PASSWORD = process.env.USER_PASSWORD || 'welcome01';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login');
  });

  test('TC-L1 valid user can log in', async ({ page }) => {
    await page.getByTestId('email').fill(EMAIL);
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-submit').click();

    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByTestId('page-title')).toHaveText('My account');
  });

  test('TC-L2 wrong password shows an error', async ({ page }) => {
    await page.getByTestId('email').fill(EMAIL);
    await page.getByTestId('password').fill('wrong-password');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-L3 empty form shows required errors', async ({ page }) => {
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('email-error')).toContainText('Email is required');
    await expect(page.getByTestId('password-error')).toContainText('Password is required');
  });
});
