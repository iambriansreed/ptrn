import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { ColorTheme } from '@ptrn/react/utils/uiContext';

import { webComponents } from '../../src/wc/names';
import { componentsWithDemo, gotoUrl } from '../utils';

/**
 * Visual regression: a screenshot of every component's main example in every theme, and of the Web Component tab where
 * one exists, compared with the baselines committed in `__screenshots__/`. A difference fails the test and the report
 * shows expected, actual and diff side by side.
 *
 * The baselines are rendered on Linux (CI's platform). Update them with `npm run test:visual:update` on Linux, or with
 * the "Update visual baselines" workflow, which uploads a fresh set as an artifact to commit. PTRN_THEME narrows the
 * run to one theme, or to a comma-separated list.
 *
 * Only the USWDS kit's two themes and their dark versions have baselines. ptrn's color themes are `default` with other
 * color families at the same grades, so their screenshots would repeat `default` in other colors, a few hundred more
 * baselines for no new layout. Their contrast is still checked: the accessibility matrix runs axe in every theme.
 */
const SCREENSHOT_THEMES: ColorTheme[] = ['default', 'default-dark', 'project-theme', 'project-theme-dark'];
const requested = process.env.PTRN_THEME?.split(',').filter(Boolean);
const unknown = requested?.filter((theme) => !(SCREENSHOT_THEMES as string[]).includes(theme)) ?? [];
const themes = requested ? SCREENSHOT_THEMES.filter((theme) => requested.includes(theme)) : SCREENSHOT_THEMES;

if (unknown.length) {
    throw new Error(
        `PTRN_THEME names ${unknown.join(', ')}, which has no baselines. Known: ${SCREENSHOT_THEMES.join(', ')}`,
    );
}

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

                    await expect(render).toHaveScreenshot(`${component.slug}-${framework}-${theme}.png`, {
                        stylePath: SCREENSHOT_CSS,
                    });
                });
            }
        }
    });
}
