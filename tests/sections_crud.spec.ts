import { test, expect } from '@playwright/test';

test('sections CRUD - add Section 2, upload different payload, switch sections, delete Section 1', async ({ page }) => {
  await page.goto('/');

  // Initially should see Section 1
  await expect(page.getByText('Section 1')).toBeVisible();

  // Add Section 2
  await page.getByText('Add Section').click();
  await expect(page.getByText('Section 2')).toBeVisible();

  // Section 2 should now be selected (current)
  const section2 = page.getByText('Section 2');
  await expect(section2).toHaveCSS('background-color', 'rgb(224, 224, 224)'); // Selected color

  // Upload payload to Section 2
  const payload2 = {
    name: "Section Two",
    entries: [
      {
        date: "2025-08-17",
        items: [{ id: "s2-1", label: "Section 2 Item" }]
      }
    ]
  };

  const fileContent2 = JSON.stringify(payload2, null, 2);
  
  await page.evaluate(([content]) => {
    const file = new File([content], 'section2.json', { type: 'application/json' });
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
  }, [fileContent2]);

  await page.getByText('Upload Section JSON').click();
  await page.waitForTimeout(100);

  // Section should be renamed
  await expect(page.getByText('Section Two')).toBeVisible();
  await expect(page.getByText('Section 2 Item')).toBeVisible();

  // Switch back to Section 1
  await page.getByText('Section 1').click();
  await expect(page.getByText('Upload JSON to bind dates')).toBeVisible(); // Should be empty

  // Switch back to Section Two to verify isolation
  await page.getByText('Section Two').click();
  await expect(page.getByText('Section 2 Item')).toBeVisible();

  // Delete Section 1
  await page.getByText('Section 1').click();
  
  // Click delete and confirm
  page.on('dialog', async dialog => {
    expect(dialog.message()).toContain('Are you sure you want to delete this section?');
    await dialog.accept();
  });
  
  await page.getByText('Delete Section').click();

  // Section 1 should be gone, Section Two should remain
  await expect(page.getByText('Section 1')).not.toBeVisible();
  await expect(page.getByText('Section Two')).toBeVisible();
  
  // App should remain stable - Section Two should still show its content
  await expect(page.getByText('Section 2 Item')).toBeVisible();
});