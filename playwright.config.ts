import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
const computer = { width: 1440, height: 900 };

/**
 * The browser tests run against the build of the site (`pnpm run build` first).
 * A phone and a computer have the same weight: each test runs on both, in the engines of Chrome, Firefox and Safari.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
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
    { name: 'computer-chromium', use: { ...devices['Desktop Chrome'], viewport: computer } },
    { name: 'computer-firefox', use: { ...devices['Desktop Firefox'], viewport: computer } },
    { name: 'computer-webkit', use: { ...devices['Desktop Safari'], viewport: computer } },
    { name: 'phone-chromium', use: { ...devices['Pixel 7'] } },
    // Firefox has no mobile emulation in Playwright: a touch screen of phone size is the nearest thing.
    {
      name: 'phone-firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 390, height: 844 }, hasTouch: true },
    },
    { name: 'phone-webkit', use: { ...devices['iPhone 14'] } },
  ],
});
