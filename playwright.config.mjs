import { defineConfig, devices } from '@playwright/test';

const base = `${(process.env.BASE_PATH || '/').replace(/\/$/, '')}/`;
const baseURL = `http://127.0.0.1:4322${base}`;
export default defineConfig({
  testDir: './tests/browser',
  outputDir: './outputs/playwright',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: 'list',
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4322',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
