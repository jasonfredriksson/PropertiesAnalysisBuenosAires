import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
    ['playwright-self-healing/reporter'],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://127.0.0.1:4173',
    headless: process.env.HEADLESS !== 'false',
    // healingConfig is provided by playwright-self-healing fixtures.
    // @ts-expect-error Playwright's UseOptions does not declare this fixture option.
    healingConfig: {
      verbose: !isCI,
      confidenceThreshold: 0.75,
      maxHealsPerTest: 3,
      maxHealsPerRun: 15,
    },
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'python3 -m http.server 4173 --directory web',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !isCI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
