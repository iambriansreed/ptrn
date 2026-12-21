import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { spec } from '../../react/src/components/InlineAlert/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const VARIANTS = ['informational', 'error', 'success', 'warning'] as const;
const LABEL = 'Changes may take a few minutes to appear.';

const alert = (page: import('@playwright/test').Page) => page.getByRole('alert');

test.describe('ptrn-inline-alert', () => {
    test('text in the default slot takes the place of label', async ({ page }) => {
        await mount(page, '<ptrn-inline-alert label="Ignored">From the slot</ptrn-inline-alert>');
        await expect(page.getByText('From the slot')).toBeVisible();
        await expect(page.getByText('Ignored')).toHaveCount(0);
    });

    test('draws the warning icon in two tones', async ({ page }) => {
        await mount(page, `<ptrn-inline-alert label="${LABEL}" variant="warning"></ptrn-inline-alert>`);
        const tones = await page
            .locator('ptrn-inline-alert svg path')
            .evaluateAll((paths) => paths.map((path) => getComputedStyle(path).fill));
        expect(new Set(tones).size).toBe(2);
    });
});

describeBehaviors(spec, {
    'renders-label': async ({ page }) => {
        await mount(page, `<ptrn-inline-alert label="${LABEL}"></ptrn-inline-alert>`);
        await expect(alert(page)).toHaveAttribute('data-ptrn', 'inline-alert');
        await expect(alert(page)).toHaveText(LABEL);
    },
    variant: async ({ page }) => {
        await mount(page, `<ptrn-inline-alert label="${LABEL}"></ptrn-inline-alert>`);
        const element = page.locator('ptrn-inline-alert');
        await expect(element).toHaveAttribute('variant', 'informational');
        await expect(alert(page)).toHaveAttribute('data-variant', 'informational');
        await expect(alert(page).locator('svg')).toHaveAttribute('data-ptrn-name', 'Info');

        await mount(page, `<ptrn-inline-alert label="${LABEL}" variant="info"></ptrn-inline-alert>`);
        await expect(alert(page)).toHaveAttribute('data-variant', 'informational');
        await expect(alert(page).locator('svg')).toHaveAttribute('data-ptrn-name', 'Info');

        for (const [variant, icon] of [
            ['error', 'Error'],
            ['success', 'CheckCircle'],
            ['warning', 'WarningTwoTone'],
        ]) {
            await element.evaluate((el, value) => el.setAttribute('variant', value), variant);
            await expect(alert(page)).toHaveAttribute('data-variant', variant);
            await expect(alert(page).locator('svg')).toHaveAttribute('data-ptrn-name', icon);
        }
    },
    identifiable: async ({ page }) => {
        await mount(
            page,
            `<input aria-describedby="hint" aria-label="Email" />
            <ptrn-inline-alert id="hint" label="${LABEL}" owner="field"></ptrn-inline-alert>`,
        );
        await expect(page.locator('ptrn-inline-alert')).toHaveAttribute('id', 'hint');
        await expect(alert(page)).toHaveAttribute('data-ptrn-owner', 'field');
        await expect(page.getByRole('textbox')).toHaveAccessibleDescription(LABEL);
    },
    'icon-decorative': async ({ page }) => {
        for (const variant of VARIANTS) {
            await mount(page, `<ptrn-inline-alert label="${LABEL}" variant="${variant}"></ptrn-inline-alert>`);
            await expect(alert(page).locator('svg')).toHaveAttribute('aria-hidden', 'true');
        }
    },
    'axe-clean': async ({ page }) => {
        for (const variant of VARIANTS) {
            await mount(page, `<ptrn-inline-alert label="${LABEL}" variant="${variant}"></ptrn-inline-alert>`);
            const results = await new AxeBuilder({ page }).include('ptrn-inline-alert').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
