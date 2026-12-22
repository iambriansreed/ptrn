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

test('the form shows one group of props at a time, finds a prop by name and undoes one change', async ({ page }) => {
    await gotoUrl(page, '/components/input-phone');
    const footer = page.locator('[data-demo-controls]');
    await footer.getByRole('button', { name: 'Change props' }).click();

    const demo = page.locator('[data-main-example]').getByRole('textbox');
    const value = footer.getByRole('textbox', { name: 'value', exact: true });
    const disabled = footer.getByRole('switch', { name: 'disabled' });
    await expect(value).toBeVisible();
    await expect(disabled).toHaveCount(0);

    await footer.getByRole('tab', { name: /State/ }).click();
    await expect(value).toHaveCount(0);
    await disabled.click();
    await expect(demo).toBeDisabled();
    await footer.getByRole('button', { name: 'Undo disabled' }).click();
    await expect(demo).toBeEnabled();

    await footer.getByLabel('Find a prop').fill('country');
    await expect(footer.getByRole('combobox', { name: 'initialCountryCode' })).toBeVisible();
    await expect(footer.locator('[data-control]')).toHaveCount(1);
});

test("a value field takes only what the component's own input takes", async ({ page }) => {
    const field = (name: string) => page.locator('[data-demo-controls]').getByRole('textbox', { name, exact: true });
    const open = async (slug: string) => {
        await gotoUrl(page, `/components/${slug}`);
        await page.getByRole('button', { name: 'Change props' }).click();
    };

    await open('input-phone');
    await field('value').pressSequentially('abc20255x50142');
    await expect(field('value')).toHaveValue('(202) 555-0142');
    await expect(page.locator('[data-main-example]').getByRole('textbox')).toHaveValue('(202) 555-0142');

    await open('input-mask');
    await field('value').pressSequentially('ab1234567899');
    await expect(field('value')).toHaveValue('123 45 6789');

    await open('otp-input');
    await field('defaultValue').pressSequentially('12ab345678');
    await expect(field('defaultValue')).toHaveValue('123456');
    await expect(page.locator('[data-main-example] input').last()).toHaveValue('6');

    await open('select');
    const value = page.locator('[data-demo-controls]').getByRole('combobox', { name: /^value/ });
    await value.click();
    await page.getByRole('option', { name: 'Option 2' }).filter({ visible: true }).click();
    await expect(page.locator('[data-main-example]')).toContainText('Option 2');
});

test('a function opens its signature, and the page keeps the parameter notes', async ({ page }) => {
    await gotoUrl(page, '/components/input-phone');

    const entry = page.locator('#prop-onChange');
    const pill = entry.getByRole('button', { name: 'function, signature of onChange' });
    const signature = page.locator('[data-props-list] [data-signature]');
    await expect(pill).toHaveText('function');
    await expect(entry.locator('[data-signature-notes] li').last()).toContainText('The two-letter code of the number');
    await expect(signature).toHaveCount(0);

    await pill.click();
    await expect(pill).toHaveAttribute('aria-expanded', 'true');
    await expect(signature).toHaveText('( next: string | undefined, countryCode: SupportedCountryCode, ) => void');

    // Opening another closes the first; Escape closes it and leaves focus on the pill.
    const other = page.locator('#prop-inputRef').getByRole('button', { name: /^function/ });
    await other.click();
    await expect(signature).toHaveText('(instance: HTMLInputElement | null) => void');
    await page.keyboard.press('Escape');
    await expect(signature).toHaveCount(0);
    await expect(other).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(signature).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(signature).toHaveCount(0);
});

test('an open signature stays inside its column on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    for (const slug of ['input-phone', 'table', 'button']) {
        await gotoUrl(page, `/components/${slug}`);
        for (const pill of await page.locator('[data-type-props] [data-function]').all()) {
            await pill.click();
            const outside = await page.locator('[data-signature]').evaluate((panel) => {
                const list = panel.closest('[data-props-list]')!.getBoundingClientRect();
                const box = panel.getBoundingClientRect();
                return box.left < list.left - 1 || box.right > list.right + 1 || panel.scrollWidth > panel.clientWidth;
            });
            expect(outside, `${slug}: ${await pill.getAttribute('aria-label')}`).toBe(false);
            await page.keyboard.press('Escape');
        }
    }
});

test('a focused phone number draws one ring, around the field', async ({ page }) => {
    await page.goto('/components/input-phone');

    const input = page.locator('[data-main-example] [data-ptrn="input-phone"] input').filter({ visible: true }).first();
    await input.click();
    await expect(input).toBeFocused();

    // The input and everything around it, up to the demo, that paints an outline.
    const rings = await input.evaluate((element) => {
        const drawn: string[] = [];
        for (
            let node: Element | null = element;
            node && !node.matches('[data-main-example]');
            node = node.parentElement
        ) {
            const { outlineStyle, outlineWidth } = getComputedStyle(node);
            if (outlineStyle !== 'none' && parseFloat(outlineWidth) > 0) drawn.push(node.outerHTML.slice(0, 80));
        }
        return drawn;
    });
    expect(rings).toHaveLength(1);
});

test('each prop has a permalink, and none is listed under "On this page"', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoUrl(page, '/components/input-phone');

    const entry = page.locator('#prop-showFlags');
    const permalink = entry.getByRole('link', { name: 'Permalink: showFlags' });
    await expect(permalink).toHaveCSS('opacity', '0');
    await entry.hover();
    await expect(permalink).toHaveCSS('opacity', '1');

    await permalink.click();
    await expect(page).toHaveURL(/#prop-showFlags$/);
    await expect(entry).toBeInViewport();

    const rail = page.locator('[data-page-rail]');
    await expect(rail.getByRole('link', { name: 'Props' })).toBeVisible();
    await expect(rail.locator('a[href^="#prop-"]')).toHaveCount(0);

    // Loading the address goes straight to the prop.
    await page.reload();
    await expect(entry).toBeInViewport();
});

for (const { name, slug } of components) {
    test(`${name} permalinks each have an id of their own`, async ({ page }) => {
        const repeated = () =>
            page.evaluate(() => {
                const ids = [...document.querySelectorAll('[data-props-list] [data-entry]')].map(({ id }) => id);
                return ids.filter((id) => document.querySelectorAll(`[id="${id}"]`).length !== 1);
            });

        await gotoUrl(page, `/components/${slug}`);
        expect(await repeated(), 'React props').toEqual([]);

        const webComponentTab = page.getByRole('tab', { name: 'Web Component' });
        if (await webComponentTab.isEnabled()) {
            await webComponentTab.click();
            await expect(page.locator('[data-wc-api] [data-entry]').first()).toBeAttached();
            expect(await repeated(), 'Web Component members').toEqual([]);
        }
    });
}
