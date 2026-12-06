import { test, expect } from '@playwright/test';

test.describe('Contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact');
  });

  test('TC-F1 valid form is sent', async ({ page }) => {
    await page.getByTestId('first-name').fill('Test');
    await page.getByTestId('last-name').fill('User');
    await page.getByTestId('email').fill('test.user@example.com');
    await page.getByTestId('subject').selectOption({ index: 1 });
    await page.getByTestId('message').fill('This is an automated test message, at least fifty characters long.');
    await page.getByTestId('contact-submit').click();

    await expect(page.getByText('Thanks for your message')).toBeVisible();
  });

  test('TC-F2 empty form shows required errors', async ({ page }) => {
    await page.getByTestId('contact-submit').click();

    await expect(page.getByTestId('first-name-error')).toBeVisible();
    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('message-error')).toBeVisible();
  });

  test('TC-F3 invalid email is rejected', async ({ page }) => {
    await page.getByTestId('email').fill('not-an-email');
    await page.getByTestId('contact-submit').click();

    await expect(page.getByTestId('email-error')).toContainText('Email format is invalid');
  });
});
