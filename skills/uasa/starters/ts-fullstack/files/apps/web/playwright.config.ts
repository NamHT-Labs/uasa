import { defineConfig, devices } from '@playwright/test';

// One journey through the browser, the web app and the API, on the production builds: `npm run build` first.
// Both servers are its own, never ones already running.
const url = `http://127.0.0.1:${process.env.E2E_PORT ?? '3100'}`;
const apiPort = process.env.E2E_API_PORT ?? '4100';
const apiUrl = `http://127.0.0.1:${apiPort}`;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: [
    {
      command: 'npm run start',
      cwd: '../api',
      env: { HOST: '127.0.0.1', PORT: apiPort },
      url: `${apiUrl}/health`,
      reuseExistingServer: false,
    },
    {
      command: `npm run start -- -H 127.0.0.1 -p ${new URL(url).port}`,
      env: { API_URL: apiUrl },
      url,
      reuseExistingServer: false,
    },
  ],
});
