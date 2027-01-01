import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

import { webComponents } from '../../src/wc/names';
import { componentsWithDemo, gotoUrl } from '../utils';
import { shotName, themes } from './shots';

/**
 * Visual regression: a screenshot of every component's main example in every theme, and of the Web Component tab where
 * one exists, compared with the baselines committed in `__screenshots__/`. A difference fails the test and the report
 * shows expected, actual and diff side by side.
 *
 * The baselines are rendered on Linux (CI's platform). Update them with the "Update visual baselines" workflow, which
 * opens a pull request with the screenshots CI took, or with `npm run test:visual:update` on Linux. The themes are in
 * shots.ts. What a main example does not show, such as an open list, is in states.spec.ts.
 */
const RENDER = '[data-main-example] [data-example-render]';
// Hides what surrounds the demo while the screenshot is taken; see the file.
const SCREENSHOT_CSS = fileURLToPath(new URL('./screenshot.css', import.meta.url));

for (const theme of themes) {
    test.describe(`theme: ${theme}`, () => {
        for (const component of componentsWithDemo) {
            const frameworks = webComponents.includes(component.name) ? ['react', 'web-component'] : ['react'];

            for (const framework of frameworks) {
                const label = framework === 'react' ? component.name : `${component.name} (Web Component)`;

                test(`${label} looks the same`, async ({ page }) => {
                    // The calendar opens on the current month, and months differ in height. A fixed date keeps it on the
                    // month the baselines show.
                    await page.clock.setFixedTime(new Date('2026-12-21T12:00:00'));
                    await gotoUrl(page, `/components/${component.slug}?theme=${theme}&framework=${framework}`);

                    await expect(page.locator('html'), 'the page applied the requested theme').toHaveAttribute(
                        'data-uswds-theme',
                        theme,
                    );

                    const render = page.locator(RENDER).first();
                    await render.waitFor();
                    // Fonts load asynchronously and the demo may animate in; settle before the shot.
                    await page.evaluate(() => document.fonts.ready);
                    await page.waitForTimeout(250);

                    await expect(render).toHaveScreenshot(shotName(component.slug, framework, theme), {
                        stylePath: SCREENSHOT_CSS,
                    });
                });
            }
        }
    });
}
