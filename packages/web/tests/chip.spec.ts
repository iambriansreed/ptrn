import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/Chip/spec';
import { icon } from './icons';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const lead = (name: string) => icon(name, 'leading-icon');
const trail = (name: string) => icon(name, 'trailing-icon');

/** Mirrors the presets in `packages/react/src/components/Chip/ChipExample.tsx`. */
const PRESETS = {
    Basic: '<ptrn-chip label="Chip 1"></ptrn-chip>',
    'Leading icon': `<ptrn-chip label="Chip 1">${lead('Add')}</ptrn-chip>`,
    'Trailing icon': `<ptrn-chip label="Chip 1">${trail('Add')}</ptrn-chip>`,
    'Both icons': `<ptrn-chip label="Chip 1">${lead('Add')}${trail('Add')}</ptrn-chip>`,
    'Trailing badge': `<ptrn-chip badge-count="2" badge-size="x-small" label="Chip 1">${lead('Add')}</ptrn-chip>`,
    'Trailing badge icon': `<ptrn-chip badge-count="2" badge-size="x-small" label="Chip 1">${trail('Cloud')}</ptrn-chip>`,
    'Assist chip': `<ptrn-chip label="Assist chip">${lead('Cloud')}</ptrn-chip>`,
    'Filter chip': `<ptrn-chip label="Filter chip">${lead('Cloud')}${trail('ExpandMore')}</ptrn-chip>`,
    'Input chip': `<ptrn-chip label="Input chip">${lead('Cloud')}${trail('Close')}</ptrn-chip>`,
    'Suggest chip': '<ptrn-chip label="Suggest chip"></ptrn-chip>',
};

/** Counts the `click` events that reach the document. */
async function clickCounter(page: Page) {
    return page.evaluateHandle(() => {
        const seen = { count: 0 };
        document.addEventListener('click', () => seen.count++);
        return seen;
    });
}

test.describe('ptrn-chip', () => {
    test('measures like the React chip', async ({ page }) => {
        await mount(page, PRESETS['Both icons']);
        const box = await page.getByRole('button', { name: 'Chip 1' }).boundingBox();
        expect(box!.height).toBe(32);
    });

    test('reflects disabled, flat and selected as attributes', async ({ page }) => {
        await mount(page, PRESETS.Basic);
        const chip = page.locator('ptrn-chip');
        await chip.evaluate((el) => Object.assign(el, { disabled: true, flat: true, selected: true }));
        await expect(chip).toHaveAttribute('disabled', '');
        await expect(chip).toHaveAttribute('flat', '');
        await expect(chip).toHaveAttribute('selected', '');
    });

    test('shows 99+ above 99', async ({ page }) => {
        await mount(page, '<ptrn-chip badge-count="120" label="Inbox"></ptrn-chip>');
        await expect(page.locator('ptrn-chip [data-badge]')).toHaveText('99+');
    });
});

describeBehaviors(spec, {
    'renders-label': async ({ page }) => {
        await mount(page, '<ptrn-chip label="Suggestion"></ptrn-chip>');
        const chip = page.getByRole('button', { name: 'Suggestion' });
        await expect(chip).toHaveAttribute('type', 'button');
        await expect(chip).toHaveText('Suggestion');
    },
    'aria-label': async ({ page }) => {
        await mount(page, '<ptrn-chip aria-label="Remove filter: Harbor" label="Harbor"></ptrn-chip>');
        await expect(page.getByRole('button', { name: 'Remove filter: Harbor' })).toHaveText('Harbor');
    },
    click: async ({ page }) => {
        await mount(page, '<ptrn-chip label="Suggestion"></ptrn-chip>');
        const clicks = await clickCounter(page);
        await page.getByRole('button', { name: 'Suggestion' }).click();
        await page.keyboard.press('Enter');
        expect(await clicks.evaluate((seen) => seen.count)).toBe(2);
    },
    disabled: async ({ page }) => {
        await mount(page, '<ptrn-chip disabled label="Suggestion"></ptrn-chip>');
        const clicks = await clickCounter(page);
        const chip = page.getByRole('button', { name: 'Suggestion' });
        await expect(chip).toBeDisabled();
        await chip.click({ force: true });
        await page.locator('ptrn-chip').evaluate((el) => (el as HTMLElement).click());
        expect(await clicks.evaluate((seen) => seen.count)).toBe(0);
    },
    selected: async ({ page }) => {
        await mount(page, '<ptrn-chip label="Filter" selected></ptrn-chip>');
        const chip = page.getByRole('button', { name: 'Filter' });
        await expect(chip).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('ptrn-chip')).toHaveAttribute('selected', '');
        await expect(chip).toHaveAttribute('data-selected', '');

        await mount(page, '<ptrn-chip label="Filter" toggle></ptrn-chip>');
        await expect(chip).toHaveAttribute('aria-pressed', 'false');
        await expect(chip).not.toHaveAttribute('data-selected');

        await mount(page, '<ptrn-chip label="Action"></ptrn-chip>');
        await expect(page.getByRole('button', { name: 'Action' })).not.toHaveAttribute('aria-pressed');
    },
    'icons-decorative': async ({ page }) => {
        await mount(page, PRESETS['Both icons']);
        const wrappers = page.locator('ptrn-chip [data-chip-icon]');
        await expect(wrappers).toHaveCount(2);
        for (const wrapper of await wrappers.all()) await expect(wrapper).toHaveAttribute('aria-hidden', 'true');
        await expect(page.locator('ptrn-chip svg')).toHaveCount(2);
        await expect(page.getByRole('button', { name: 'Chip 1' })).toBeVisible();
    },
    'trailing-badge': async ({ page }) => {
        await mount(page, '<ptrn-chip badge-count="7" label="Inbox"></ptrn-chip>');
        await expect(page.locator('ptrn-chip [data-badge]')).toHaveText('7');

        await mount(page, `<ptrn-chip badge-count="7" label="Inbox">${trail('Cloud')}</ptrn-chip>`);
        await expect(page.locator('ptrn-chip [data-badge]')).toHaveCount(0);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-chip').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
