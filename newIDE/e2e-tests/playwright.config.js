const path = require('node:path');
const { defineConfig } = require('@playwright/test');

const externalServerURL = process.env.GDEVELOP_DEV_SERVER_URL;
const baseURL = new URL(externalServerURL || 'http://localhost:3000').origin;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 150_000,
  expect: { timeout: 15_000 },
  workers: 1,
  use: {
    baseURL,
    locale: 'en-US',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'web' }, { name: 'electron' }],
  webServer: externalServerURL
    ? undefined
    : {
        command: 'npm start',
        cwd: path.join(__dirname, '../app'),
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 300_000,
      },
});
