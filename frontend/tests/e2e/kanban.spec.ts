import { expect, test } from '@playwright/test';

test('board loads with five columns and seeded cards', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByTestId('column-backlog')).toBeVisible();
  await expect(page.getByTestId('column-research')).toBeVisible();
  await expect(page.getByTestId('column-in-progress')).toBeVisible();
  await expect(page.getByTestId('column-review')).toBeVisible();
  await expect(page.getByTestId('column-done')).toBeVisible();

  await expect(
    page.getByRole('heading', { name: 'Map onboarding flow' }),
  ).toBeVisible();
});

test('can add, rename, and delete cards', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Card title for Backlog').fill('E2E card');
  await page
    .getByLabel('Card details for Backlog')
    .fill('Created from Playwright test');
  await page
    .getByTestId('column-backlog')
    .getByRole('button', { name: 'Add Card' })
    .click();

  await expect(page.getByRole('heading', { name: 'E2E card' })).toBeVisible();

  await page.getByRole('button', { name: 'Rename Backlog' }).click();
  await page.getByLabel('Backlog title').fill('Intake');
  await page.keyboard.press('Tab');

  await expect(
    page.getByRole('button', { name: 'Rename Intake' }),
  ).toBeVisible();

  await page
    .getByRole('heading', { name: 'E2E card' })
    .locator('..')
    .getByRole('button', { name: 'Delete E2E card' })
    .click();
  await expect(page.getByRole('heading', { name: 'E2E card' })).toHaveCount(0);
});
