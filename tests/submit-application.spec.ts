import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

// The app under test writes here. The path is set in playwright.config.ts.
const LOG_FILE = 'test-results/applications.jsonl';

interface SavedRecord {
  reference: string;
  application: { name: string; income: number; amount: number };
}

test('REQ-1: a customer can submit an application and gets a reference number', { tag: '@REQ-1' }, async ({ page }) => {
  await page.goto('/');

  await page.getByTestId('name').fill('Hazel Oakes');
  await page.getByTestId('income').fill('52000');
  await page.getByTestId('amount').fill('8000');
  await page.getByRole('button', { name: 'Submit application' }).click();

  await expect(page.getByTestId('confirmation')).toContainText('Application received');
  await expect(page.getByTestId('reference')).toHaveText(/^EP-[A-Z0-9]{10}$/);

  // The screen can look right while the saved record is wrong, so check the record too.
  const reference = await page.getByTestId('reference').innerText();
  const lines = (await readFile(LOG_FILE, 'utf8')).trim().split('\n');
  const records = lines.map((line) => JSON.parse(line) as SavedRecord);
  const saved = records.find((record) => record.reference === reference);

  expect(saved?.application).toEqual({ name: 'Hazel Oakes', income: 52000, amount: 8000 });
});
