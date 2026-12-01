import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Reuse the browser install from the previous lesson.
const require = createRequire(new URL('../day46/package.json', import.meta.url));
const { chromium, expect } = require('@playwright/test');
import { fixture, steps } from '../../lib/day47.mjs';

export async function checkQuote({ url, directory, label }) {
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
  const attempts = [];
  try {
    for (let index = 1; index <= 2; index++) {
      const folder = join(directory, 'attempt-' + index);
      await mkdir(folder, { recursive: true });
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      try {
        await context.tracing.start({ snapshots: true, screenshots: true });
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        const name = page.getByLabel('Driver name', { exact: true });
        const email = page.getByLabel('Email', { exact: true });
        const age = page.getByLabel('Driver age', { exact: true });
        const years = page.getByLabel('Years licensed', { exact: true });
        const performed = [];
        await page.goto(url);
        await expect(name).toBeVisible();
        performed.push(steps[0]);
        await name.fill(fixture.name);
        await email.fill(fixture.email);
        await expect(email).toHaveValue(fixture.email);
        await email.screenshot({ path: join(folder, 'email-before.png') });
        performed.push(steps[1]);
        await age.fill(fixture.age);
        await years.fill(fixture.years);
        await years.press('Tab');
        performed.push(steps[2]);
        await expect(name).toHaveValue(fixture.name);
        await expect(age).toHaveValue(fixture.age);
        await expect(years).toHaveValue(fixture.years);
        await expect(email).toBeVisible();
        let status = 'passed';
        try {
          await expect(email).toHaveValue(fixture.email, { timeout: 3000 });
        } catch (error) {
          if (error.matcherResult?.name !== 'toHaveValue') throw error;
          status = 'failed';
        }
        const actual = await email.inputValue();
        await email.screenshot({ path: join(folder, 'email-after.png') });
        await page.screenshot({ path: join(folder, 'form.png'), fullPage: true });
        attempts.push({ attempt: index, steps: performed, expected: fixture.email, actual, status,
          screenshots: ['email-before.png', 'email-after.png', 'form.png'].map(f => 'attempt-' + index + '/' + f),
          trace: 'attempt-' + index + '/trace.zip' });
        console.log(`${label} attempt ${index}: ${status}; email after Tab = ${JSON.stringify(actual)}`);
      } finally {
        try { await context.tracing.stop({ path: join(folder, 'trace.zip') }); }
        finally { await context.close(); }
      }
    }
    const report = { label, browser: 'Chromium ' + browser.version(), attempts };
    await writeFile(join(directory, 'observations.json'), JSON.stringify(report, null, 2) + '\n');
    return report;
  } finally { await browser.close(); }
}
