import { test, expect } from '@playwright/test';

test('upload valid JSON - uploads a valid Gym payload', async ({ page }) => {
  await page.goto('/');

  // Create a valid section payload
  const validPayload = {
    name: "Gym",
    entries: [
      {
        date: "2025-08-17", // Sunday
        items: [
          { id: "g-1", label: "Lower: Squat 3x5" },
          { id: "g-2", label: "Leg press 3x12" }
        ]
      },
      {
        date: "2025-08-18", // Monday
        items: [
          { id: "g-3", label: "Upper: Bench 3x8" }
        ]
      }
    ]
  };

  // Create a temporary file with the payload
  const fileContent = JSON.stringify(validPayload, null, 2);
  
  // Set up the file input to handle the file upload
  await page.evaluate(([content]) => {
    // Override the file input creation
    const originalCreateElement = document.createElement;
    document.createElement = function(tagName) {
      const element = originalCreateElement.call(this, tagName);
      if (tagName === 'input' && arguments.length === 1) {
        // This will be our file input
        setTimeout(() => {
          if (element.type === 'file') {
            const file = new File([content], 'gym.json', { type: 'application/json' });
            const dt = new DataTransfer();
            dt.items.add(file);
            Object.defineProperty(element, 'files', {
              value: dt.files,
              writable: false
            });
            element.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }, 0);
      }
      return element;
    };
  }, [fileContent]);

  // Click the upload button
  await page.getByText('Upload Section JSON').click();

  // Wait for the upload to process
  await page.waitForTimeout(100);

  // Check that sidebar renames to "Gym"
  await expect(page.getByText('Gym')).toBeVisible();

  // Check that the hint text is gone
  await expect(page.getByText('Upload JSON to bind dates')).not.toBeVisible();

  // Check that first cell has the expected content
  await expect(page.getByText('Lower: Squat 3x5')).toBeVisible();
  await expect(page.getByText('Leg press 3x12')).toBeVisible();

  // Check that second cell has the expected content
  await expect(page.getByText('Upper: Bench 3x8')).toBeVisible();

  // Check no console errors
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  
  expect(errors).toHaveLength(0);
});