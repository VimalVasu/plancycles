import { test, expect } from '@playwright/test';

test('boot test - loads app, sees Section 1, sees 4x7 grid, hint visible', async ({ page }) => {
  await page.goto('/');

  // Check that Section 1 is visible in sidebar
  await expect(page.getByText('Section 1')).toBeVisible();

  // Check that the hint text is visible
  await expect(page.getByText('Upload JSON to bind dates')).toBeVisible();

  // Check that we have a 4x7 grid (7 headers + 28 cells = 35 elements)
  const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (const header of dayHeaders) {
    await expect(page.getByText(header)).toBeVisible();
  }

  // Count calendar cells (should be 28)
  const cells = page.locator('[style*="min-height: 80px"]');
  await expect(cells).toHaveCount(28);
});