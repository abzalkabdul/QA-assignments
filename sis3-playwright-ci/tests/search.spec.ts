import { test, expect } from '@playwright/test';

test.describe('Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('product-name').first()).toBeVisible();
  });

  test('TC-S1 search "pliers" returns only pliers', async ({ page }) => {
    await page.getByTestId('search-query').fill('pliers');
    await page.getByTestId('search-submit').click();

    await expect(page.getByTestId('search-caption')).toContainText('pliers');
    const names = page.getByTestId('product-name');
    await expect(names.first()).toBeVisible();
    for (const name of await names.allTextContents()) {
      expect(name.toLowerCase()).toContain('pliers');
    }
  });

  test('TC-S2 unknown word shows "no products"', async ({ page }) => {
    await page.getByTestId('search-query').fill('qwertyzzz');
    await page.getByTestId('search-submit').click();

    await expect(page.getByTestId('no-results')).toContainText('There are no products found');
  });

  test('TC-S3 reset brings back the full list', async ({ page }) => {
    const before = await page.getByTestId('product-name').count();
    await page.getByTestId('search-query').fill('pliers');
    await page.getByTestId('search-submit').click();
    await expect(page.getByTestId('search-caption')).toBeVisible();

    await page.getByTestId('search-reset').click();
    await expect(page.getByTestId('product-name')).toHaveCount(before);
  });
});
