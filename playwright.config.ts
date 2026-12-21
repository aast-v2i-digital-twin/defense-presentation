import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  timeout: 65_000,
  use: {
    browserName: 'chromium',
    channel: process.env.DEFENSE_BROWSER_CHANNEL,
    screenshot: 'only-on-failure',
  },
  webServer: [
    { command: 'npm run serve -- presenter 4173', url: 'http://127.0.0.1:4173' },
    { command: 'npm run serve -- audience 4174', url: 'http://127.0.0.1:4174' },
  ],
});
