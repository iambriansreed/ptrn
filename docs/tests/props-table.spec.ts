import { test, expect } from '@playwright/test';

import { components, gotoUrl } from './utils';

/**
 * The React props and the Web Component attributes, events, slots and parts (PropsList) never run past their column, at
 * a desktop width (the docs column is 624px beside the page's contents list), a small laptop's or a phone's. They lay
 * themselves out by their own width, so a long prop name, type or default has to wrap. Nothing in them scrolls sideways
 * or is cut off either.
 */
const LISTS = '[data-props-list]';

for (const width of [1440, 1024, 390]) {
    test.describe(`at ${width}px`, () => {
        test.use({ viewport: { width, height: 900 } });

        for (const component of components) {
            test(`${component.name} props tables fit their column`, async ({ page }) => {
                await gotoUrl(page, `/components/${component.slug}`);
                await page.waitForLoadState('networkidle');

                const overflowing = () =>
                    page.evaluate((lists) => {
                        const problems: string[] = [];
                        for (const list of document.querySelectorAll(lists)) {
                            const edge = list.getBoundingClientRect().right;
                            for (const el of list.querySelectorAll('*:not([data-sr-only])')) {
                                const over = Math.round(el.getBoundingClientRect().right - edge);
                                const entry = el.closest('[data-entry]')?.querySelector('dt')?.textContent;
                                if (over > 1) problems.push(`${entry}: ${el.tagName} is ${over}px past its column`);
                                else if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
                                    problems.push(`${entry}: ${el.tagName} is cut off or scrolls`);
                            }
                        }
                        return problems;
                    }, LISTS);

                expect(await overflowing(), 'React props wider than their column').toEqual([]);

                const webComponentTab = page.getByRole('tab', { name: 'Web Component' });
                if (await webComponentTab.isEnabled()) {
                    await webComponentTab.click();
                    await expect(page.locator(`[data-wc-api] ${LISTS}`).first()).toBeVisible();
                    expect(await overflowing(), 'Web Component members wider than their column').toEqual([]);
                }
            });
        }
    });
}

test('the demo footer changes, copies and resets the demo', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await gotoUrl(page, '/components/button');

    const footer = page.locator('[data-demo-controls]');
    const label = footer.getByTestId('label-Input').getByRole('textbox');
    const demo = page.locator('[data-main-example]');
    await expect(label).toHaveCount(0);

    await footer.getByRole('button', { name: 'Change props' }).click();
    await label.fill('Save the draft');
    await expect(demo.getByRole('button', { name: 'Save the draft' })).toBeVisible();

    await footer.getByRole('button', { name: 'Copy code' }).click();
    await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toMatch(/^<Button[\s\S]*label="Save the draft"/);

    await footer.getByRole('button', { name: 'Reset' }).click();
    await expect(demo.getByRole('button', { name: 'Example label' })).toBeVisible();
    await expect(label).toHaveValue('Example label');

    await footer.getByRole('button', { name: 'Hide props' }).click();
    await expect(label).toHaveCount(0);
});
