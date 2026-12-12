import { defineConfig } from '@playwright/test'

const apiPort = process.env.WAYPOINT_TEST_API_PORT ?? '8081'
const uiPort = process.env.WAYPOINT_TEST_UI_PORT ?? '5174'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  use: { baseURL: `http://localhost:${uiPort}`, trace: process.env.WAYPOINT_NO_TRACE ? 'off' : 'retain-on-failure', launchOptions: { executablePath: process.env.WAYPOINT_CHROMIUM } },
  webServer: [
    {
      command: 'java -jar ../backend/target/waypoint-0.1.0-SNAPSHOT.jar',
      env: {
        PORT: apiPort,
        DB_NAME: 'waypoint_test',
        UPLOAD_DIRECTORY: '../.local/test-uploads',
        GOOGLE_FORM_URL: 'https://docs.google.com/forms/d/e/waypoint-test/viewform',
        GOOGLE_FORM_ENTRY_BOOKING_REFERENCE: 'entry.101',
        GOOGLE_FORM_ENTRY_PACKAGE_NAME: 'entry.102',
        GOOGLE_FORM_ENTRY_TRAVELLER_COUNT: 'entry.103',
        GOOGLE_FORM_ENTRY_TOTAL_AMOUNT: 'entry.104',
        GOOGLE_FORM_ENTRY_CONTACT: 'entry.105',
      },
      url: `http://localhost:${apiPort}/actuator/health`,
      timeout: 60_000,
    },
    {
      command: `npm run dev -- --port ${uiPort}`,
      env: { WAYPOINT_API_ORIGIN: `http://127.0.0.1:${apiPort}` },
      url: `http://localhost:${uiPort}`,
      timeout: 30_000,
    },
  ],
})
