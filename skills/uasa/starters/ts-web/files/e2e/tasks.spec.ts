import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a task is added and completed, an empty one is refused', async ({ page }) => {
  // The forms work without JavaScript too, so a script that the policy blocks shows only on the console.
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const accessibilityProblems = async () => (await new AxeBuilder({ page }).analyze()).violations;

  const headers = (await page.goto('/'))?.headers();
  expect(headers?.['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers?.['x-content-type-options']).toBe('nosniff');
  expect(headers?.['referrer-policy']).toBe('strict-origin-when-cross-origin');

  const title = `Write tests ${Date.now()}`;
  const task = page.getByRole('listitem').filter({ hasText: title });
  const add = page.getByRole('button', { name: 'Add' });
  await page.getByLabel('New task').fill(title);
  await add.click();
  await expect(task).toBeVisible();

  await add.click();
  await expect(page.getByRole('alert').filter({ hasText: 'Enter a title.' })).toBeVisible();
  expect(await accessibilityProblems()).toEqual([]);

  await page.getByRole('button', { name: `Complete ${title}` }).click();
  await expect(task).toContainText('Done');
  await page.reload();
  await expect(task).toContainText('Done');
  expect(await accessibilityProblems()).toEqual([]);

  expect(errors).toEqual([]);
});
