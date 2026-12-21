import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/DatePickerRange/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** The React suite's Subject: "Event dates" from 03/10/2026 to 03/14/2026 unless the attributes say otherwise. */
const range = (attributes = 'start="03/10/2026" end="03/14/2026"') =>
    `<div style="width: 320px"><ptrn-date-picker-range aria-label="Event dates" id="event" name="event" ${attributes}></ptrn-date-picker-range></div>`;

/** Mirrors the presets in `packages/react/src/components/DatePickerRange/DatePickerRangeExample.tsx`. */
const PRESETS = {
    'Event dates': range(
        'start-label="Event start date" end-label="Event end date" start="03/10/2026" end="03/14/2026"',
    ),
    'Leave request': `<div style="width: 320px"><ptrn-date-picker-range label="Leave request" name="leave" start-label="First day of leave" end-label="Last day of leave" min-date="01/05/2026" max-date="12/31/2026"></ptrn-date-picker-range></div>`,
};

const startField = (page: Page) => page.getByRole('textbox', { name: 'Start date' });
const endField = (page: Page) => page.getByRole('textbox', { name: 'End date' });
const calendar = (page: Page) => page.getByRole('dialog', { name: 'Choose date' });
const day = (page: Page, label: string) => calendar(page).locator(`td[aria-label="${label}"]`);

test.describe('ptrn-date-picker-range', () => {
    test('submits both dates with a form', async ({ page }) => {
        await mount(page, `<form>${range()}</form>`);
        const entries = () => page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()]);
        expect(await entries()).toEqual([
            ['event-start', '03/10/2026'],
            ['event-end', '03/14/2026'],
        ]);
    });
});

describeBehaviors(spec, {
    'label-and-error': async ({ page }) => {
        await mount(
            page,
            '<ptrn-date-picker-range label="Trip dates" error-message="Choose dates within the season." name="trip"></ptrn-date-picker-range>',
        );
        await expect(page.getByRole('group', { name: 'Trip dates' }).first()).toBeVisible();
        for (const field of [startField(page), endField(page)])
            await expect(field).toHaveAttribute('aria-invalid', 'true');
        await expect(page.getByText('Choose dates within the season.')).toHaveCount(1);
    },
    'renders-both': async ({ page }) => {
        await mount(page, range());
        await expect(page.getByRole('group', { name: 'Event dates' })).toBeVisible();
        await expect(startField(page)).toHaveValue('03/10/2026');
        await expect(endField(page)).toHaveValue('03/14/2026');
    },
    typing: async ({ page }) => {
        await mount(page, range('start="03/10/2026"'));
        await page.evaluate(() => {
            (window as unknown as { changes: unknown[] }).changes = [];
            document.addEventListener('ptrn-change', (event) =>
                (window as unknown as { changes: unknown[] }).changes.push((event as CustomEvent).detail),
            );
        });
        await endField(page).pressSequentially('0');
        expect(await page.evaluate(() => (window as unknown as { changes: unknown[] }).changes)).toEqual([
            { start: '03/10/2026', end: '0' },
        ]);
    },
    'start-limits-end': async ({ page }) => {
        await mount(page, range());
        await page
            .locator('ptrn-date-picker[data-part="end"]')
            .getByRole('button', { name: 'Toggle calendar' })
            .click();
        await expect(calendar(page)).toBeVisible();
        await expect(day(page, '9 March 2026')).toHaveAttribute('aria-disabled', 'true');
        await expect(day(page, '10 March 2026')).not.toHaveAttribute('aria-disabled');
        await expect(day(page, '12 March 2026')).toHaveAttribute('data-in-range');
        await expect(day(page, '15 March 2026')).not.toHaveAttribute('data-in-range');
    },
    'end-before-start': async ({ page }) => {
        await mount(page, range('start="03/10/2026" end="03/01/2026"'));
        await expect(endField(page)).toHaveAttribute('aria-invalid', 'true');
        await expect(page.getByText('Choose an end date on or after 03/10/2026.')).toBeVisible();
    },
    'axe-clean': async ({ page }) => {
        for (const html of [range(), ...Object.values(PRESETS)]) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-date-picker-range').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
