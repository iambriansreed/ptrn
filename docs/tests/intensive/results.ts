import fs from 'node:fs';
import path from 'node:path';

/** Where the accessibility suite records what each component passed, relative to the docs package. */
export const RESULTS_DIR = 'accessibility-results';

/**
 * Playwright's global setup for `npm run test:a11y`: clears the previous run's records, so the evidence merged
 * afterwards holds only what this run checked.
 */
export default function clearResults() {
    fs.rmSync(path.join(import.meta.dirname, '..', '..', RESULTS_DIR), { recursive: true, force: true });
}
