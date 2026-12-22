import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/ListItem/spec';
import { mount as mountQuirks } from './mount';
import { describeBehaviors } from './spec';

/**
 * Mounts in standards mode: the row is `height: 100%`, as in React, which in quirks mode (a page with no doctype)
 * stretches to the viewport.
 */
const mount = (page: Page, html: string) => mountQuirks(page, `<!doctype html>${html}`);

const AVATAR =
    '<span slot="leading" style="display:inline-block;width:40px;height:40px;border-radius:50%;background:#ccc"></span>';
const CHECKBOX = '<input slot="trailing" type="checkbox" aria-label="Checkbox demo" />';

/**
 * Mirrors the presets in `packages/react/src/components/ListItem/ListItemExample.tsx`, with plain HTML for the avatar
 * and checkbox.
 */
const PRESETS = {
    'Long label': `<div style="width: 300px"><ptrn-list-item label="Notes from the quarterly planning review with the design, engineering and product teams" sub-text="Last modified: Jan 21, 2026">${AVATAR}${CHECKBOX}</ptrn-list-item></div>`,
    'As div':
        '<ptrn-list-item label="role = &quot;button&quot;" sub-text="aria-disabled = {true}" role="button" aria-disabled="true" clickable></ptrn-list-item>',
    'As button': '<ptrn-list-item label="as=&quot;button&quot;" sub-text="Button example" clickable></ptrn-list-item>',
    'As button (disabled)':
        '<ptrn-list-item label="as=&quot;button&quot;" sub-text="Disabled button example" clickable disabled></ptrn-list-item>',
    'As button (read only)':
        '<ptrn-list-item label="as=&quot;button&quot;" sub-text="Read only button example" clickable readonly></ptrn-list-item>',
};

const row = (page: Page) => page.locator('ptrn-list-item [data-ptrn="list-item"]');

/** Counts `click` events that reach a listener on the element. */
const countClicks = (page: Page) =>
    page.evaluate(() => {
        (window as unknown as { clicks: number }).clicks = 0;
        document.querySelector('ptrn-list-item')!.addEventListener('click', () => {
            (window as unknown as { clicks: number }).clicks += 1;
        });
    });
const clicks = (page: Page) => page.evaluate(() => (window as unknown as { clicks: number }).clicks);

test.describe('ptrn-list-item', () => {
    test('is 52px tall with 8px padding, as React', async ({ page }) => {
        await mount(page, '<ptrn-list-item label="Project report"></ptrn-list-item>');
        expect((await row(page).boundingBox())!.height).toBe(52);
        await expect(row(page)).toHaveCSS('padding', '8px');
    });

    test('a cut-short label shows whole in a tooltip on hover', async ({ page }) => {
        await mount(page, PRESETS['Long label']);
        await page.locator('ptrn-list-item [data-item-label] [data-text]').hover();
        await expect(page.locator('ptrn-list-item [data-ptrn="tooltip"]')).toBeVisible();
    });

    test('a label that fits shows no tooltip', async ({ page }) => {
        await mount(page, '<ptrn-list-item label="Short"></ptrn-list-item>');
        await page.locator('ptrn-list-item [data-item-label] [data-text]').hover();
        await expect(page.locator('ptrn-list-item [data-ptrn="tooltip"]')).toBeHidden();
    });

    test('active and aria-selected highlight the row', async ({ page }) => {
        await mount(page, '<ptrn-list-item label="Open" clickable active></ptrn-list-item>');
        const base = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        await expect(row(page)).not.toHaveCSS('background-color', base);
        await mount(page, '<ptrn-list-item label="Option" role="option" aria-selected="true"></ptrn-list-item>');
        await expect(row(page)).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    });

    test('aria-label names the link or button', async ({ page }) => {
        await mount(page, '<ptrn-list-item label="Open" clickable aria-label="Open the file"></ptrn-list-item>');
        await expect(page.getByRole('button', { name: 'Open the file' })).toBeVisible();
    });
});

describeBehaviors(spec, {
    'renders-label': async ({ page }) => {
        await mount(
            page,
            '<ptrn-list-item label="Project report" sub-text="Last modified: Jan 21, 2026"></ptrn-list-item>',
        );
        await expect(row(page)).toContainText('Project report');
        await expect(page.locator('ptrn-list-item [data-sub-text]')).toHaveText('Last modified: Jan 21, 2026');
        await expect(row(page)).not.toHaveAttribute('role');
        await expect(row(page)).toHaveAttribute('tabindex', '-1');
    },
    'leading-trailing': async ({ page }) => {
        await mount(
            page,
            '<ptrn-list-item label="File"><i slot="leading" data-testid="lead">L</i><b slot="trailing" data-testid="trail">T</b></ptrn-list-item>',
        );
        const [lead, label, trail] = await Promise.all([
            page.getByTestId('lead').boundingBox(),
            page.getByText('File').boundingBox(),
            page.getByTestId('trail').boundingBox(),
        ]);
        expect(lead!.x).toBeLessThan(label!.x);
        expect(trail!.x).toBeGreaterThan(label!.x);
        await expect(page.locator('ptrn-list-item [data-leading]')).toBeVisible();
        await mount(page, '<ptrn-list-item label="File"></ptrn-list-item>');
        await expect(page.locator('ptrn-list-item [data-leading]')).toBeHidden();
    },
    'tab-index': async ({ page }) => {
        // An element with a role is the item, so its own tabindex wins over the default, 0 and -1 alike.
        await mount(page, '<ptrn-list-item clickable label="Open" role="option" tabindex="-1"></ptrn-list-item>');
        await expect(page.locator('ptrn-list-item')).toHaveAttribute('tabindex', '-1');
        await mount(page, '<ptrn-list-item label="Static" role="option" tabindex="0"></ptrn-list-item>');
        await expect(page.locator('ptrn-list-item')).toHaveAttribute('tabindex', '0');
    },
    clickable: async ({ page }) => {
        await mount(page, '<ptrn-list-item label="Open" clickable></ptrn-list-item>');
        await countClicks(page);
        const button = page.getByRole('button', { name: 'Open' });
        await expect(button).toHaveAttribute('tabindex', '0');
        await button.click();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        expect(await clicks(page)).toBe(3);
    },
    link: async ({ page }) => {
        await mount(page, '<ptrn-list-item href="/files/project-report" label="Project report"></ptrn-list-item>');
        const link = page.getByRole('link', { name: 'Project report' });
        await expect(link).toHaveAttribute('href', '/files/project-report');
        expect(await link.evaluate((el) => el.tagName)).toBe('A');
    },
    'disabled-readonly': async ({ page }) => {
        await mount(page, '<ptrn-list-item label="Open" clickable disabled></ptrn-list-item>');
        await countClicks(page);
        await expect(row(page)).toHaveAttribute('data-disabled');
        await expect(row(page)).not.toHaveAttribute('data-action');
        await row(page).click({ force: true });
        await page.locator('ptrn-list-item').evaluate((el) => (el as HTMLElement).click());
        expect(await clicks(page)).toBe(0);

        await mount(page, '<ptrn-list-item label="Open" clickable readonly></ptrn-list-item>');
        await countClicks(page);
        await expect(row(page)).toHaveAttribute('data-readonly');
        await row(page).click();
        expect(await clicks(page)).toBe(0);
    },
    'role-override': async ({ page }) => {
        await mount(
            page,
            '<ptrn-list-item label="Option 1" role="option" aria-selected="false" clickable></ptrn-list-item>',
        );
        await countClicks(page);
        const option = page.getByRole('option', { name: 'Option 1' });
        expect(await option.evaluate((el) => el.localName)).toBe('ptrn-list-item');
        await expect(option).toHaveAttribute('tabindex', '0');
        await expect(page.getByRole('button')).toHaveCount(0);
        await option.focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        expect(await clicks(page)).toBe(2);
    },
    'empty-label': async ({ page }) => {
        await mount(page, '<ptrn-list-item label=""></ptrn-list-item>');
        expect(await page.locator('ptrn-list-item').evaluate((el) => el.shadowRoot!.children.length)).toBe(0);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-list-item').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
