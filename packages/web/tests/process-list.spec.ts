import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/ProcessList/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const STEPS = `<ptrn-process-list-item heading="Start a process"><p>Check that you qualify.</p><ul><li>Nullam sit amet enim.</li></ul></ptrn-process-list-item>
<ptrn-process-list-item heading="Proceed to the second step"></ptrn-process-list-item>
<ptrn-process-list-item heading="Complete the step-by-step process"><p>Send it in.</p></ptrn-process-list-item>`;

// Mirror the presets in the React component's example file, so both implementations are held to the same cases.
const PRESETS = {
    Default: `<ptrn-process-list>${STEPS}</ptrn-process-list>`,
    'No text': `<ptrn-process-list size="large" heading-level="p"><ptrn-process-list-item heading="Start a process."></ptrn-process-list-item><ptrn-process-list-item heading="Proceed to the second step."></ptrn-process-list-item></ptrn-process-list>`,
    'Custom sizing': `<ptrn-process-list size="large">${STEPS}</ptrn-process-list>`,
};

describeBehaviors(spec, {
    list: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(page.getByRole('list').first()).toHaveAttribute('role', 'list');
        const steps = page.locator('ptrn-process-list-item');
        await expect(steps).toHaveCount(3);
        for (const step of await steps.all()) await expect(step).toHaveAttribute('role', 'listitem');
        const numbers = await steps.evaluateAll((items) =>
            items.map((item) => item.shadowRoot!.querySelector('[data-counter]')!.textContent),
        );
        expect(numbers).toEqual(['1', '2', '3']);
    },
    headings: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3);

        await mount(page, PRESETS.Default.replace('<ptrn-process-list>', '<ptrn-process-list heading-level="2">'));
        await expect(page.getByRole('heading', { level: 2 })).toHaveCount(3);

        await mount(page, PRESETS['No text']);
        await expect(page.getByRole('heading')).toHaveCount(0);
        await expect(page.getByText('Start a process.')).toBeVisible();
    },
    content: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(page.getByText('Check that you qualify.')).toBeVisible();
        const hidden = await page
            .locator('ptrn-process-list-item')
            .nth(1)
            .evaluate((item) => item.shadowRoot!.querySelector('[data-process-list-content]')!.hasAttribute('hidden'));
        expect(hidden).toBe(true);
    },
    sizes: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(page.locator('ptrn-process-list')).toHaveAttribute('size', 'default');
        const size = () =>
            page
                .locator('ptrn-process-list-item')
                .first()
                .evaluate((item) =>
                    parseFloat(
                        getComputedStyle(item.shadowRoot!.querySelector('[data-process-list-heading]')!).fontSize,
                    ),
                );
        const small = await size();

        await mount(page, PRESETS['Custom sizing']);
        await expect(page.locator('ptrn-process-list')).toHaveAttribute('size', 'large');
        expect(await size()).toBeGreaterThan(small);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-process-list').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
