const { defineConfig } = require('@playwright/test');
const path = require('node:path');

const directory = process.env.DAY46_RESULT_DIR;
if (!directory) throw new Error('Use npm test so each run has its own evidence folder.');

module.exports = defineConfig({
  testDir: './tests',
  workers: 1,
  retries: 0,
  forbidOnly: true,
  timeout: 45000,
  outputDir: path.join(directory, 'browser'),
  reporter: [
    ['list'],
    ['json', { outputFile: path.join(directory, 'playwright.json') }],
    ['html', { outputFolder: path.join(directory, 'html'), open: 'never' }],
  ],
  use: {
    baseURL: 'https://insurance.roadtoqa.com',
    browserName: 'chromium',
    channel: process.env.PW_CHANNEL || undefined,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
