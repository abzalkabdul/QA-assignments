import { test, expect, Page } from '@playwright/test';

// Reads all prices on the page as numbers: "14.15" -> 14.15
async function prices(page: Page): Promise<number[]> {
  const texts = await page.getByTestId('product-price').allTextContents();
  return texts.map(t => parseFloat(t.replace(/[^0-9.]/g, '')));
}

async function names(page: Page): Promise<string[]> {
  return (await page.getByTestId('product-name').allTextContents()).map(n => n.trim());
}

async function sortBy(page: Page, value: string) {
  // wait for the API call that loads the sorted list, not a fixed sleep
  const response = page.waitForResponse(r => r.url().includes('/products') && r.url().includes('sort='));
  await page.getByTestId('sort').selectOption(value);
  await response;
}

const isSorted = <T>(list: T[], cmp: (a: T, b: T) => number) =>
  list.length > 1 && list.every((v, i) => i === 0 || cmp(list[i - 1], v) <= 0);

test.describe('Sorting', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('product-name').first()).toBeVisible();
  });

  // expect.poll re-reads the page until the new order is rendered (or times out)
  test('TC-O1 name A-Z', async ({ page }) => {
    await sortBy(page, 'name,asc');
    await expect.poll(async () => isSorted(await names(page), (a, b) => a.localeCompare(b))).toBe(true);
  });

  test('TC-O2 price low to high', async ({ page }) => {
    await sortBy(page, 'price,asc');
    await expect.poll(async () => isSorted(await prices(page), (a, b) => a - b)).toBe(true);
  });

  test('TC-O3 price high to low', async ({ page }) => {
    await sortBy(page, 'price,desc');
    await expect.poll(async () => isSorted(await prices(page), (a, b) => b - a)).toBe(true);
  });
});
