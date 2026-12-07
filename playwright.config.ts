import { defineConfig, devices } from '@playwright/test'

const port = process.env.E2E_PORT ?? '43401'
const url = `http://127.0.0.1:${port}`
// Playwright's Firefox does not start on every machine, so the Firefox smoke runs only where E2E_FIREFOX=1 is set (CI).
const firefoxSmoke = process.env.E2E_FIREFOX === '1'
// The WebKit smoke (CSS zoom, mask, container units) is opt-in as well: E2E_WEBKIT=1.
const webkitSmoke = process.env.E2E_WEBKIT === '1'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: url,
  },
  projects: [
    { name: 'chromium' },
    ...(firefoxSmoke ? [{ name: 'firefox', testMatch: 'firefox-smoke.spec.ts', use: { ...devices['Desktop Firefox'] } }] : []),
    ...(webkitSmoke ? [{ name: 'webkit', testMatch: 'webkit-smoke.spec.ts', use: { ...devices['Desktop Safari'] } }] : []),
  ],
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url,
    reuseExistingServer: false,
  },
})
