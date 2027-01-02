import { defineConfig, devices } from '@playwright/test';

// Runs against the production build: `npm run build` first. The server is its own, never one already running.
const url = `http://127.0.0.1:${process.env.E2E_PORT ?? '3100'}`;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: {
    command: `npm run start -- -H 127.0.0.1 -p ${new URL(url).port}`,
    url,
    reuseExistingServer: false,
  },
});
