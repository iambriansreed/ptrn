import fs from 'node:fs';
import path from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { COLOR_THEMES } from '@ptrn/react/utils/uiContext';

import { gotoUrl, componentsWithDemo } from '../utils';
import { RESULTS_DIR } from './results';

/**
 * The accessibility matrix: axe-core on every component's main example in every theme.
 *
 * PTRN_THEME narrows the run to one theme, or to a comma-separated list, so CI can run the themes as parallel jobs.
 * Each test asserts the theme the page actually applied before scanning, so a broken query string fails loudly instead
 * of scanning the default theme for every row of the matrix.
 *
 * A component that passes leaves a record of every check axe-core ran on it and passed, or could not decide, in
 * `accessibility-results/<theme>/<slug>.json`. `npm run accessibility:report` merges them into the evidence the
 * component's page shows behind its "Passed WCAG 2.1 AA" tag; see `.scripts/accessibility-report.ts`.
 */
const requested = process.env.PTRN_THEME?.split(',').filter(Boolean);
const unknown = requested?.filter((theme) => !(COLOR_THEMES as readonly string[]).includes(theme)) ?? [];
const themes = requested ? COLOR_THEMES.filter((theme) => requested.includes(theme)) : [...COLOR_THEMES];

if (unknown.length) {
    throw new Error(`PTRN_THEME names ${unknown.join(', ')}, which is not a theme. Known: ${COLOR_THEMES.join(', ')}`);
}

for (const theme of themes) {
    test.describe(`theme: ${theme}`, () => {
        for (const component of componentsWithDemo) {
            test(`${component.name} has no automatically detectable accessibility violations`, async ({
                page,
            }, testInfo) => {
                await gotoUrl(page, `/components/${component.slug}?theme=${theme}`);

                await expect(page.locator('html'), 'the page applied the requested theme').toHaveAttribute(
                    'data-uswds-theme',
                    theme,
                );

                const renderSelector = '[data-main-example] [data-example-render]';
                await page.locator(renderSelector).first().waitFor();

                const results = await new AxeBuilder({ page }).include(renderSelector).analyze();

                if (results.violations.length > 0) {
                    await testInfo.attach(`axe-violations-${component.slug}-${theme}.json`, {
                        body: JSON.stringify(results.violations, null, 2),
                        contentType: 'application/json',
                    });
                }

                expect(results.violations).toEqual([]);

                const rules = (list: typeof results.passes) =>
                    list.map(({ id, help, helpUrl, tags }) => ({ id, help, helpUrl, tags }));
                const file = path.join(testInfo.project.testDir, '..', RESULTS_DIR, theme, `${component.slug}.json`);
                fs.mkdirSync(path.dirname(file), { recursive: true });
                fs.writeFileSync(
                    file,
                    JSON.stringify({
                        component: component.name,
                        slug: component.slug,
                        theme,
                        axeVersion: results.testEngine.version,
                        passes: rules(results.passes),
                        incomplete: rules(results.incomplete),
                    }),
                );
            });
        }
    });
}
