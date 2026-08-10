import { test, expect } from '@playwright/test';

test('renders core UI', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'DataLens' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Try Sample Data/i })).toBeVisible();
});

test('renders charts after analysis', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Try Sample Data/i }).click();
  await expect(page.getByText('Numeric Summary')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('svg.recharts-surface').first()).toBeVisible();
});

test('no layout overflow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Try Sample Data/i }).click();
  await expect(page.getByText('Numeric Summary')).toBeVisible({ timeout: 15000 });
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});
