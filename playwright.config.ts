import { defineConfig, devices } from '@playwright/test';

// Not 3100, so tests can run while `npm start` is open.
const TEST_URL = 'http://127.0.0.1:3101';

export default defineConfig({
  testDir: 'tests',
  // A test that needs a second try is a broken test.
  retries: 0,
  // A leftover test.only would silently hide every other test.
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: TEST_URL },
  // Playwright starts the real app before the tests and stops it after.
  webServer: {
    command: 'node app/server.ts',
    url: TEST_URL,
    // Always a fresh server, never one still running old code.
    reuseExistingServer: false,
    env: { PORT: '3101', APPLICATIONS_LOG: 'test-results/applications.jsonl' },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
