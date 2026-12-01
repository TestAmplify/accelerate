const { test, expect } = require('../day46/node_modules/@playwright/test');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

test('Quote step 1 with the four driver details', async ({ page }, testInfo) => {
  await page.goto(pathToFileURL(path.resolve(__dirname, '../day47/quote.html')).href);
  const name = page.getByLabel('Driver name');
  const email = page.getByLabel('Email', { exact: true });
  const years = page.getByLabel('Years licensed');
  const next = page.getByRole('button', { name: 'Continue' });

  await name.fill('Casey Example');
  await email.fill('casey@example.com');
  await page.getByLabel('Driver age').fill('35');
  await years.fill('10');
  await expect(next, 'continue-ready').toBeEnabled();
  await years.press('Tab');

  // Each project runs the same steps in a fresh browser context.
  if (testInfo.project.name === 'email') {
    await expect(email, 'email-retained').toHaveValue('casey@example.com');
  }
  if (testInfo.project.name === 'name') {
    await expect(name, 'name-retained').toHaveValue('Casey Example');
  }
});
