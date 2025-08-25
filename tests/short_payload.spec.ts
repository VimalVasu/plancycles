import { test, expect } from '@playwright/test';

test('short payload - 27 entries leaves last cell blank', async ({ page }) => {
  await page.goto('/');

  // Create payload with only 27 entries
  const entries = [];
  for (let i = 0; i < 27; i++) {
    entries.push({
      date: `2025-08-${17 + i}`,
      items: [{ id: `item-${i}`, label: `Item ${i}` }]
    });
  }

  const payload = {
    name: "Short Test",
    entries
  };

  const fileContent = JSON.stringify(payload, null, 2);
  
  await page.evaluate(([content]) => {
    const file = new File([content], 'short.json', { type: 'application/json' });
    const dt = new DataTransfer();
    dt.items.add(file);
    
    document.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).textContent?.includes('Upload Section JSON')) {
        setTimeout(() => {
          const input = document.querySelector('input[type="file"]') as HTMLInputElement;
          if (input) {
            input.files = dt.files;
            input.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }, 10);
      }
    });
  }, [fileContent]);

  await page.getByText('Upload Section JSON').click();
  await page.waitForTimeout(100);

  // Check that first 27 cells have content
  const cells = page.locator('[style*="minHeight: 80px"]');
  
  // First 27 cells should have items
  for (let i = 0; i < 27; i++) {
    await expect(cells.nth(i).getByText(`Item ${i}`)).toBeVisible();
  }

  // Last cell (index 27) should be empty - no date label or items
  const lastCell = cells.nth(27);
  await expect(lastCell).toBeEmpty();
});