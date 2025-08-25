import { test, expect } from '@playwright/test';

test('multi items autosize - cell with many long labels wraps/shrinks', async ({ page }) => {
  await page.goto('/');

  // Create payload with one day having many long labels
  const longLabels = [
    "This is a very long label that should cause text wrapping and font size reduction",
    "Another extremely long label with lots of text to test the auto-sizing functionality",
    "Yet another long label that will contribute to the overflow",
    "Fourth long label for testing purposes",
    "Fifth label to ensure we have enough content to trigger auto-sizing"
  ];

  const payload = {
    name: "Autosize Test",
    entries: [
      {
        date: "2025-08-17",
        items: longLabels.map((label, i) => ({ id: `long-${i}`, label }))
      }
    ]
  };

  const fileContent = JSON.stringify(payload, null, 2);
  
  await page.evaluate(([content]) => {
    const file = new File([content], 'autosize.json', { type: 'application/json' });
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

  // Get the first cell which should have the auto-sized content
  const firstCell = page.locator('[style*="minHeight: 80px"]').first();
  const itemsContainer = firstCell.locator('div').nth(1); // Second div should be items container

  // Check that font-size is between 8px and 12px
  const fontSize = await itemsContainer.evaluate(el => {
    return window.getComputedStyle(el).fontSize;
  });

  const fontSizeNum = parseFloat(fontSize.replace('px', ''));
  expect(fontSizeNum).toBeGreaterThanOrEqual(8);
  expect(fontSizeNum).toBeLessThanOrEqual(12);

  // Check that content doesn't overflow the container height
  const { clientHeight, scrollHeight } = await itemsContainer.evaluate(el => ({
    clientHeight: el.clientHeight,
    scrollHeight: el.scrollHeight
  }));

  // Allow for a small tolerance due to rounding
  expect(scrollHeight).toBeLessThanOrEqual(clientHeight + 5);
});