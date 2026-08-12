import { expect, test } from '@playwright/test';

test('landing page exposes the primary conversion journey', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: 'Statunox' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const registration = page
    .getByRole('link', { name: /Start for free|Commencer gratuitement/ })
    .first();
  await expect(registration).toBeVisible();
  await registration.click();
  await expect(page).toHaveURL(/\/register$/);
});

test('language selector updates visible copy', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'EN' }).click();
  await expect(page.getByRole('heading', { name: /Your services/ })).toBeVisible();
  await page.getByRole('button', { name: 'FR' }).click();
  await expect(page.getByRole('heading', { name: /Vos services/ })).toBeVisible();
});
