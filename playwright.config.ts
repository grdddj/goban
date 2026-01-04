import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  timeout: 10000,
  expect: {
    timeout: 10000,
  },
  use: {
    baseURL: 'http://localhost:5174',
    trace: 'on-first-retry',
    screenshot: 'on',
    actionTimeout: 10000,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: [
    {
      command: 'VITE_PORT=5174 VITE_API_PORT=3001 npm run dev',
      url: 'http://localhost:5174',
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
    },
    {
      command:
        'DATABASE_PATH=./data/e2e-test.db PORT=3001 LOG_FILE=./logs/e2e-test.log npm run dev',
      url: 'http://localhost:3001/api/health',
      cwd: './server',
      reuseExistingServer: !process.env.CI,
      timeout: 30 * 1000,
    },
  ],
});
