import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
const desk = { width: 1440, height: 900 };

/**
 * End-to-end tests run against the build of the site (`pnpm run build` first).
 * Each test sets the clock of the page itself, so the state of the map is the same on each day.
 * Three engines cover Chrome, Firefox and Safari, on a desktop screen and on a phone.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  snapshotPathTemplate: '{testDir}/__snapshots__/{testFileName}/{arg}-{projectName}{ext}',
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.004, animations: 'disabled' },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
  },
  webServer: {
    // `--ignore-lock` keeps the server in the foreground. Without it, Astro starts a background server
    // when an AI agent runs the tests, and Playwright sees that its command has ended.
    command: `pnpm run preview --host 127.0.0.1 --port ${PORT} --ignore-lock`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: desk } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: desk } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: desk } },
    { name: 'phone-chromium', use: { ...devices['Pixel 7'] } },
    { name: 'phone-webkit', use: { ...devices['iPhone 14'] } },
    // Firefox has no mobile emulation in Playwright: a touch screen of phone size is the nearest thing.
    {
      name: 'phone-firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 390, height: 844 }, hasTouch: true },
    },
  ],
});
