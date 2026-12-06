import { defineConfig, devices } from '@playwright/test';

// GitHub Actions sets CI=true automatically. On a laptop it is not set.
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,               // shards split single tests, not whole files
  forbidOnly: isCI,                  // a forgotten test.only fails CI
  retries: isCI ? 2 : 0,             // an unstable test is marked "flaky", not red
  workers: isCI ? 2 : undefined,     // GitHub runners have 2-4 vCPUs
  reporter: isCI
    ? [
        ['list'],
        ['blob'],                                        // one file per shard, merged later
        ['junit', { outputFile: 'reports/junit.xml' }],
      ]
    : [['list'], ['html', { open: 'on-failure' }]],
  use: {
    baseURL: process.env.BASE_URL || 'https://practicesoftwaretesting.com',
    testIdAttribute: 'data-test',    // getByTestId('x') finds [data-test="x"]
    trace: 'on-first-retry',         // trace of exactly the failed attempt
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
