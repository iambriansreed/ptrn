import { defineConfig, devices } from '@playwright/test';

/**
 * Docs site tests.
 *
 * - `npm test` runs the regular suite (console errors and examples on every page, component behavior).
 * - `npm run test:a11y` (PTRN_A11Y=1) runs the accessibility matrix instead: axe on every component's main example, in
 *   every theme, or only the theme named by PTRN_THEME. CI runs one job per theme. Each passing component leaves a
 *   record in `accessibility-results/`, which `npm run accessibility:report` turns into the evidence on its page.
 * - `npm run test:visual` (PTRN_VISUAL=1) runs the visual regression suite instead: a screenshot of every component's
 *   main example, the overlays open and a few layout variants, against the baselines in `tests/visual/__screenshots__`.
 *   `npm run test:visual:update` rewrites the baselines (on Linux, the platform CI renders on).
 * - The site under test is `dist`, served by `vite preview`. Build it first (`npm run build:docs` at the root). Set
 *   TEST_URL to test an already running server instead (`npm run test:dev` targets the dev server).
 * - PTRN_DOCS_PORT serves the site on another port (default 8055), so several checkouts can run the suite at once without
 *   one reusing another's server.
 * - PLAYWRIGHT_CHROMIUM_EXECUTABLE points the tests at a Chromium that is already on the machine, for environments that
 *   cannot download the browser Playwright pins. CI leaves it unset and installs the pinned browser.
 */
const PORT = Number(process.env.PTRN_DOCS_PORT) || 8055;
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const a11y = !!process.env.PTRN_A11Y;
const visual = !!process.env.PTRN_VISUAL;
const baseURL = process.env.TEST_URL || `http://127.0.0.1:${PORT}`;

export default defineConfig({
    testDir: './tests',
    testMatch: a11y
        ? ['**/tests/intensive/**/*.spec.ts']
        : visual
          ? ['**/tests/visual/**/*.spec.ts']
          : ['**/tests/*.spec.ts', '**/tests/components/**/*.spec.ts'],
    // The accessibility suite records what each component passed; a run starts from an empty record.
    globalSetup: a11y ? './tests/intensive/results.ts' : undefined,
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    // A visual difference is deterministic; retrying it only hides flakes in the baselines.
    retries: process.env.CI && !visual ? 2 : 0,
    // GitHub's runners for a public repository have 4 cores. The visual suite uses all 4. The docs suite stays at 2:
    // at 4, the 320px layout checks measured demos before they had settled and ~25 of them went flaky per run.
    workers: process.env.CI ? (visual ? 4 : 2) : undefined,
    reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'html',
    // One baseline per screenshot name, with no platform or project suffix: CI and the update workflow both render on
    // Linux, which is the only platform the baselines are valid for.
    snapshotPathTemplate: '{testDir}/visual/__screenshots__/{arg}{ext}',
    expect: {
        toHaveScreenshot: {
            animations: 'disabled',
            caret: 'hide',
            scale: 'css',
            // Antialiasing differs slightly between Chromium builds; a real change moves far more pixels than this.
            maxDiffPixelRatio: 0.002,
        },
    },
    use: {
        baseURL,
        trace: 'on-first-retry',
        ...(executablePath ? { launchOptions: { executablePath } } : {}),
    },
    webServer: process.env.TEST_URL
        ? undefined
        : {
              command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
              url: baseURL,
              reuseExistingServer: !process.env.CI,
              timeout: 60_000,
          },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
