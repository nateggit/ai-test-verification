import { expect, test } from '@playwright/test';

test('REQ-1: a customer can submit an application and gets a reference number', async ({ page }) => {
  await page.goto('/');

  await page.getByTestId('name').fill('Hazel Oakes');
  await page.getByTestId('income').fill('52000');
  await page.getByTestId('amount').fill('8000');
  await page.getByRole('button', { name: 'Submit application' }).click();

  await expect(page.getByTestId('confirmation')).toContainText('Application received');
  await expect(page.getByTestId('reference')).toHaveText(/^EP-[A-Z0-9]{10}$/);
});
