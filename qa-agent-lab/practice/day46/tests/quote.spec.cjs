const { test, expect } = require('@playwright/test');

test('AC2 — Continue after entering the four driver fields', async ({ page }) => {
  await test.step('Open the Meridian driver form', async () => {
    await page.goto('/');
    await expect(page.getByLabel('Driver name', { exact: true })).toBeVisible();
  });

  await test.step('Enter name, email, age and years licensed', async () => {
    await page.getByLabel('Driver name', { exact: true }).fill('Casey Example');
    await page.getByLabel('Email', { exact: true }).fill('casey@example.com');
    await page.getByLabel('Driver age', { exact: true }).fill('35');
    await page.getByLabel('Years licensed', { exact: true }).fill('10');
  });

  await test.step('Check the Continue button', async () => {
    const continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    await expect(continueButton).toBeVisible();
    await expect(continueButton).toBeEnabled();
  });
});
