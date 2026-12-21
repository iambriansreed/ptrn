import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/CardSummary/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

// Mirror the presets in the React component's example file, so both implementations are held to the same cases.
const PRESETS = {
    'Key information': `<ptrn-card-summary heading="Key information"><ul><li>Applications close on March 31.</li><li>You need a photo ID and proof of address.</li></ul></ptrn-card-summary>`,
    'Next steps': `<ptrn-card-summary heading="What you can do now"><ul><li><a href="#check">Check if you qualify</a></li><li><a href="#apply">Apply online or in person</a></li></ul></ptrn-card-summary>`,
    'Short summary': `<ptrn-card-summary heading="In short"><p>Update your address within 10 days.</p></ptrn-card-summary>`,
};

describeBehaviors(spec, {
    region: async ({ page }) => {
        await mount(page, PRESETS['Key information']);
        await expect(page.getByRole('region', { name: 'Key information' })).toBeVisible();
    },
    'heading-level': async ({ page }) => {
        await mount(page, PRESETS['Key information']);
        await expect(page.getByRole('heading', { level: 2, name: 'Key information' })).toBeVisible();
        await mount(page, '<ptrn-card-summary heading="Key information" heading-level="4">Body</ptrn-card-summary>');
        await expect(page.getByRole('heading', { level: 4, name: 'Key information' })).toBeVisible();
    },
    'renders-children': async ({ page }) => {
        await mount(page, PRESETS['Next steps']);
        // The body is slotted, so it is the element's child in the page, shown inside the region.
        await expect(page.getByRole('region', { name: 'What you can do now' })).toBeVisible();
        await expect(
            page.locator('ptrn-card-summary').getByRole('link', { name: 'Check if you qualify' }),
        ).toBeVisible();
    },
    'passes-attributes': async ({ page }) => {
        // The element is the summary: attributes and a reference apply to it directly.
        await mount(
            page,
            '<ptrn-card-summary heading="In short" id="summary" data-testid="summary">Body</ptrn-card-summary>',
        );
        const el = page.getByTestId('summary');
        await expect(el).toHaveAttribute('id', 'summary');
        expect(await el.evaluate((node) => node.tagName)).toBe('PTRN-CARD-SUMMARY');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-card-summary').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
