import { test, expect } from '@playwright/test';

test.describe('Product page and cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-name').first().click();
    await expect(page.getByTestId('add-to-cart')).toBeVisible();
  });

  test('TC-C1 add one product', async ({ page }) => {
    await page.getByTestId('add-to-cart').click();

    await expect(page.getByText('Product added to shopping cart')).toBeVisible();
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');
  });

  test('TC-C2 add with quantity 3', async ({ page }) => {
    await page.getByTestId('increase-quantity').click();
    await page.getByTestId('increase-quantity').click();
    await expect(page.getByTestId('quantity')).toHaveValue('3');

    await page.getByTestId('add-to-cart').click();
    await expect(page.getByTestId('cart-quantity')).toHaveText('3');
  });

  test('TC-C3 cart page shows the product', async ({ page }) => {
    const name = (await page.getByTestId('product-name').textContent())!.trim();
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');

    await page.getByTestId('nav-cart').click();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.getByTestId('product-title').first()).toContainText(name);
  });
});
