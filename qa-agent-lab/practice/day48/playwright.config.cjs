const path = require('node:path');

module.exports = {
  testDir: __dirname,
  testMatch: 'quote.spec.cjs',
  outputDir: path.resolve(__dirname, '../../artifacts/day48/test-results'),
  reporter: [[require.resolve('./reporter.cjs')], ['list']],
  workers: 1,
  retries: 0,
  expect: { timeout: 1500 },
  use: { browserName: 'chromium', channel: process.env.PW_CHANNEL || undefined },
  projects: ['baseline', 'email', 'name'].map(name => ({ name })),
};
