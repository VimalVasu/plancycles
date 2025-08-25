import { test, expect } from '@playwright/test';

test('mismatch and truncation - payload with one wrong date and 30 entries', async ({ page }) => {
  await page.goto('/');

  // Create payload with 30 entries and one wrong date
  const entries = [];
  for (let i = 0; i < 30; i++) {
    const date = i === 5 ? "2025-08-15" : `2025-08-${17 + i}`; // Wrong date at position 5
    entries.push({
      date,
      items: [{ id: `item-${i}`, label: `Item ${i}` }]
    });
  }

  const payload = {
    name: "Test",
    entries
  };

  const fileContent = JSON.stringify(payload, null, 2);
  
  // Set up file upload
  await page.evaluate(([content]) => {
    const file = new File([content], 'test.json', { type: 'application/json' });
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

  // Should only have 28 populated cells (entries beyond 28 are ignored)
  const cells = page.locator('[style*="minHeight: 80px"]');
  await expect(cells).toHaveCount(28);

  // Check that the mismatched date appears in red (position 5)
  // The date should be displayed in red text
  const mismatchedCell = cells.nth(5);
  const dateElement = mismatchedCell.locator('div').first();
  await expect(dateElement).toHaveCSS('color', 'rgb(255, 0, 0)'); // Red color
});