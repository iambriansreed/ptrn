import { test, expect } from '@playwright/test';
import { COLOR_THEMES } from '@ptrn/react/utils/uiContext';

import { AccessibilityReport } from '../src/utils/accessibilityReport';
import { components, componentsWithDemo, gotoUrl } from './utils';

/**
 * A component page's header names the component's phase and, when the accessibility suite checks the component
 * (axe-core on its main example in every theme), a "Passed WCAG 2.1 AA" tag beside it. The tag opens the evidence: the
 * checks the suite recorded, served at `accessibility/<slug>.json`. These tests serve that file themselves, so they do
 * not depend on an accessibility run having happened on this machine.
 */
const tested = componentsWithDemo.find((component) => component.name === 'Button');
const untested = components.find((component) => component.name === 'Portal');

const REPORT: AccessibilityReport = {
    component: 'Button',
    axeVersion: '4.10.2',
    date: '2026-12-01T12:00:00.000Z',
    commit: 'abcdef1234567890',
    themes: [...COLOR_THEMES],
    checks: [
        {
            id: 'color-contrast',
            help: 'Elements must meet minimum color contrast ratio thresholds',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/color-contrast',
            criteria: ['1.4.3'],
            level: 'AA',
            passed: [...COLOR_THEMES.filter((theme) => theme !== 'clay')],
            review: ['clay'],
        },
        {
            id: 'button-name',
            help: 'Buttons must have discernible text',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/button-name',
            criteria: ['4.1.2'],
            level: 'A',
            passed: [...COLOR_THEMES],
            review: [],
        },
    ],
};

test('a component the accessibility suite checks has the tag beside its phase', async ({ page }) => {
    expect(tested, 'Button is in the accessibility suite').toBeDefined();
    await gotoUrl(page, `/components/${tested!.slug}`);

    await expect(page.locator('[data-component-header] [data-ptrn="tag"]')).toHaveText([
        'Stable',
        'Passed WCAG 2.1 AA',
    ]);
    // The tooltip describes the tag; the tag's own text stays its name.
    await expect(page.getByRole('button', { name: 'Passed WCAG 2.1 AA' })).toHaveAccessibleDescription(
        'Passes WCAG 2.1 Level AA automated tests',
    );
    await expect(page.locator('[data-main-example]').getByRole('tab', { name: 'Accessibility' })).toHaveCount(0);
});

test('the tag opens the checks the component passed', async ({ page }) => {
    await page.route(`**/accessibility/${tested!.slug}.json`, (route) => route.fulfill({ json: REPORT }));
    await gotoUrl(page, `/components/${tested!.slug}`);

    await page.getByRole('button', { name: 'Passed WCAG 2.1 AA' }).click();
    const dialog = page.getByRole('dialog', { name: 'Button accessibility tests' });

    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
        `passed every automated check that axe-core 4.10.2 ran on it, with no violations, in all ${COLOR_THEMES.length} themes.`,
    );
    await expect(dialog.getByRole('link', { name: 'abcdef1' })).toHaveAttribute(
        'href',
        'https://github.com/iambriansreed/ptrn/commit/abcdef1234567890',
    );

    await expect(dialog.getByRole('heading', { name: 'Checks passed (2)' })).toBeVisible();
    await expect(dialog.getByRole('row', { name: /Buttons must have discernible text/ })).toContainText(
        `4.1.2, level A`,
    );
    await expect(dialog.getByRole('row', { name: /Buttons must have discernible text/ })).toContainText(
        `All ${COLOR_THEMES.length}`,
    );
    // A check axe-core could not decide in one theme is listed for a person, naming that theme.
    await expect(dialog.getByRole('heading', { name: 'Left for a person to check (1)' })).toBeVisible();
    await expect(dialog.getByRole('row', { name: /color contrast/ }).last()).toContainText('Clay');

    const rule = dialog.getByRole('link', { name: 'Buttons must have discernible text' });
    await expect(rule).toHaveAttribute('target', '_blank');
});

test('without results, the tag says the build has none', async ({ page }) => {
    await page.route(`**/accessibility/${tested!.slug}.json`, (route) =>
        route.fulfill({ status: 404, contentType: 'text/html', body: '<!doctype html><title>Not found</title>' }),
    );
    await gotoUrl(page, `/components/${tested!.slug}`);

    await page.getByRole('button', { name: 'Passed WCAG 2.1 AA' }).click();

    await expect(page.getByRole('dialog')).toContainText('This build of the site has no test results.');
});

test('a component the accessibility suite does not check has no tag', async ({ page }) => {
    expect(untested, 'Portal is documented').toBeDefined();
    expect(componentsWithDemo, 'Portal has no demo to check').not.toContain(untested);
    await gotoUrl(page, `/components/${untested!.slug}`);

    await expect(page.locator('[data-component-header] [data-ptrn="tag"]')).toHaveText(['Utility']);
    await expect(page.locator('[data-accessibility-tested]')).toHaveCount(0);
});

// A component USWDS lacks no longer carries a mark in its header row: its description ends by saying it is ptrn's own
// and, where USWDS has components that do a similar job, links to them.
test("a ptrn-only component's description says it is ptrn's own and links the similar USWDS components", async ({
    page,
}) => {
    const calendar = components.find((component) => component.name === 'Calendar');
    expect(calendar?.ptrnOnly, 'Calendar is ptrn only').toBe(true);
    await gotoUrl(page, `/components/${calendar!.slug}`);

    const sentence = page.locator('[data-component-page] article p', {
        hasText: 'This is an original ptrn component',
    });
    await expect(sentence).toHaveText(
        'This is an original ptrn component, similar to USWDS Date picker and Date range picker.',
    );
    await expect(sentence.getByRole('link', { name: 'Date picker', exact: true })).toHaveAttribute(
        'href',
        'https://designsystem.digital.gov/components/date-picker/',
    );
    await expect(page.locator('[data-component-header] [data-ptrn-only-mark]')).toHaveCount(0);
});

test("a ptrn-only component with nothing similar in USWDS says only that it is ptrn's own", async ({ page }) => {
    const avatar = components.find((component) => component.name === 'Avatar');
    expect(avatar?.uswdsSimilar, 'nothing in USWDS is like Avatar').toBeUndefined();
    await gotoUrl(page, `/components/${avatar!.slug}`);

    await expect(
        page.locator('[data-component-page] article p').getByText('This is an original ptrn component.'),
    ).toBeVisible();
});

test("a component USWDS has does not say it is ptrn's own", async ({ page }) => {
    expect(tested!.ptrnOnly, 'Button is in USWDS').toBeFalsy();
    await gotoUrl(page, `/components/${tested!.slug}`);

    await expect(page.getByText('This is an original ptrn component')).toHaveCount(0);
});

test("a component USWDS has ends its description by linking the USWDS page it is ptrn's version of", async ({
    page,
}) => {
    expect(tested!.uswds, 'Button is USWDS Button').toEqual([
        { name: 'Button', url: 'https://designsystem.digital.gov/components/button/' },
    ]);
    await gotoUrl(page, `/components/${tested!.slug}`);

    const sentence = page.locator('[data-component-page] article p', { hasText: "This is ptrn's version of USWDS" });
    await expect(sentence).toHaveText("This is ptrn's version of USWDS Button.");
    await expect(sentence.getByRole('link', { name: 'Button', exact: true })).toHaveAttribute(
        'href',
        'https://designsystem.digital.gov/components/button/',
    );
});

test('a generated field wrapper links the USWDS page of the control it wraps', async ({ page }) => {
    const inputField = components.find((component) => component.name === 'InputField');
    expect(inputField?.uswds?.map(({ name }) => name)).toEqual(['Text input']);
    await gotoUrl(page, `/components/${inputField!.slug}`);

    await expect(page.getByRole('link', { name: 'Text input', exact: true })).toHaveAttribute(
        'href',
        'https://designsystem.digital.gov/components/text-input/',
    );
});

// Every component page leads to USWDS: a ptrn-only one through its description's "original ptrn component" sentence,
// every other non-utility through the USWDS page it is ptrn's version of.
test('every component that is not ptrn only or a utility names its USWDS counterpart', () => {
    const missing = components
        .filter((component) => !component.ptrnOnly && component.phase !== 'Utility' && !component.uswds?.length)
        .map((component) => component.name);
    expect(missing).toEqual([]);
});
