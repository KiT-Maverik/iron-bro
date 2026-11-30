import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

const E2E_ARTIFACTS_DIRECTORY = resolve(process.cwd(), 'docs/testing/e2e-artifacts');
const E2E_RESULTS_DIRECTORY = resolve(process.cwd(), 'docs/testing/e2e-results');

export default defineConfig({
    forbidOnly: Boolean(process.env.CI),
    outputDir: E2E_ARTIFACTS_DIRECTORY,
    reporter: [['dot'], ['html', { open: 'never', outputFolder: E2E_RESULTS_DIRECTORY }]],
    retries: process.env.CI ? 2 : 0,
    testDir: '../../',
    testMatch: ['components/**/*.e2e.spec.ts', 'testing/userJourneys/**/*.e2e.spec.ts'],
    use: {
        baseURL: 'http://127.0.0.1:4173',
        trace: 'on-first-retry',
    },
    webServer: {
        command: 'npm run dev -- --host 127.0.0.1 --port 4173',
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
        url: 'http://127.0.0.1:4173',
    },
});
