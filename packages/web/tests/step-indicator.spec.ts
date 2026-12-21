import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/StepIndicator/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const STEPS = ['Personal information', 'Household status', 'Supporting documents', 'Signature', 'Review and submit'];
const items = (steps = STEPS) =>
    steps.map((step) => `<ptrn-step-indicator-item label="${step}"></ptrn-step-indicator-item>`).join('');
const indicator = (attrs: string, steps = STEPS) =>
    `<ptrn-step-indicator ${attrs}>${items(steps)}</ptrn-step-indicator>`;

// Mirror the presets in the React component's example file, so both implementations are held to the same cases.
const PRESETS = {
    Default: indicator('current-step="3"'),
    'No labels': indicator('current-step="3" no-labels'),
    Centered: indicator('current-step="3" centered'),
    Counters: indicator('current-step="3" counters="default"'),
    'Small counters': indicator('current-step="3" counters="small"'),
    'Centered counters': indicator('current-step="3" counters="default" centered'),
    Short: indicator('current-step="2"', STEPS.slice(0, 3)),
};

/** The shadow root's segments, as [status, text]. */
const segments = (page: import('@playwright/test').Page) =>
    page.locator('ptrn-step-indicator').evaluate((el) =>
        [...el.shadowRoot!.querySelectorAll('[data-segment]')].map((li) => ({
            status: li.getAttribute('data-status'),
            current: li.getAttribute('aria-current'),
            text: li.textContent!.replace(/\s+/g, ' ').trim(),
        })),
    );
const root = (page: import('@playwright/test').Page, attr: string) =>
    page
        .locator('ptrn-step-indicator')
        .evaluate((el, name) => el.shadowRoot!.querySelector('[data-ptrn]')!.getAttribute(name), attr);

describeBehaviors(spec, {
    segments: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(page.getByRole('listitem')).toHaveCount(5);
        expect((await segments(page)).map((s) => s.status)).toEqual([
            'complete',
            'complete',
            'current',
            'incomplete',
            'incomplete',
        ]);
    },
    current: async ({ page }) => {
        await mount(page, PRESETS.Default);
        expect((await segments(page)).map((s) => s.current)).toEqual([null, null, 'step', null, null]);

        await mount(page, indicator('current-step="9"'));
        expect((await segments(page))[4].status).toBe('current');

        await mount(page, indicator('current-step="-2"'));
        expect((await segments(page))[0].status).toBe('current');
    },
    'status-text': async ({ page }) => {
        await mount(page, PRESETS.Default);
        const all = await segments(page);
        expect(all[0].text).toBe('Personal information completed');
        expect(all[2].text).toBe('Supporting documents');
        expect(all[3].text).toBe('Signature not completed');
    },
    heading: async ({ page }) => {
        await mount(page, PRESETS.Default);
        await expect(page.getByRole('heading', { level: 2 })).toHaveText(/Step\s*3\s*of 5\s*Supporting documents/);

        await mount(page, indicator('current-step="3" heading="Upload your documents" heading-level="4"'));
        await expect(page.getByRole('heading', { level: 4 })).toHaveText(/Step\s*3\s*of 5\s*Upload your documents/);
    },
    'no-labels': async ({ page }) => {
        await mount(page, PRESETS['No labels']);
        const hidden = await page
            .locator('ptrn-step-indicator')
            .evaluate((el) => el.shadowRoot!.querySelector('[data-segments]')!.getAttribute('aria-hidden'));
        expect(hidden).toBe('true');
        expect((await segments(page)).every((s) => s.text === '' && s.current === null)).toBe(true);
    },
    counters: async ({ page }) => {
        await mount(page, indicator('counters="small" centered'));
        expect(await root(page, 'data-counters')).toBe('small');
        expect(await root(page, 'data-centered')).toBe('');

        await mount(page, indicator('counters="default" no-labels'));
        expect(await root(page, 'data-counters')).toBeNull();
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-step-indicator').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
