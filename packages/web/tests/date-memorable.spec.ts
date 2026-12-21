import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/DateMemorable/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** The React suite's Subject: a "Date of birth" group at January 19 2000 unless the attributes say otherwise. */
const memorable = (attributes = 'month="01" day="19" year="2000"') =>
    `<ptrn-date-memorable aria-label="Date of birth" name="birthday" ${attributes}></ptrn-date-memorable>`;

/** Mirrors the presets in `packages/react/src/components/DateMemorable/DateMemorableExample.tsx`. */
const PRESETS = {
    'Date of birth': `<ptrn-date-memorable label="Date of birth" helper-text="For example: January 19 2000" name="birthday"></ptrn-date-memorable>`,
    'Not a real day': `<ptrn-date-memorable label="Passport issue date" helper-text="As printed on page 2 of your passport." error-message="Enter a real date, such as January 19 2000." name="passport-issued" month="02" day="30" year="2019"></ptrn-date-memorable>`,
};

const month = (page: Page) => page.getByRole('combobox', { name: /Month/ });
const dayField = (page: Page) => page.getByRole('textbox', { name: 'Day' });
const yearField = (page: Page) => page.getByRole('textbox', { name: 'Year' });
const record = (page: Page) =>
    page.evaluate(() => {
        (window as unknown as { changes: unknown[] }).changes = [];
        document.addEventListener('ptrn-change', (event) =>
            (window as unknown as { changes: unknown[] }).changes.push((event as CustomEvent).detail),
        );
    });
const lastChange = (page: Page) => page.evaluate(() => (window as unknown as { changes: unknown[] }).changes.at(-1));

test.describe('ptrn-date-memorable', () => {
    test('submits the three parts with a form, and a required one blocks it until all are filled', async ({ page }) => {
        await mount(page, `<form>${memorable('month="01" day="19" year="2000" required')}</form>`);
        const entries = () => page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()]);
        expect(await entries()).toEqual([
            ['birthday-month', '01'],
            ['birthday-day', '19'],
            ['birthday-year', '2000'],
        ]);
        expect(await page.evaluate(() => document.querySelector('form')!.checkValidity())).toBe(true);

        await yearField(page).fill('');
        expect(await page.evaluate(() => document.querySelector('form')!.checkValidity())).toBe(false);
    });
});

describeBehaviors(spec, {
    'renders-parts': async ({ page }) => {
        await mount(page, memorable());
        await expect(page.getByRole('group', { name: 'Date of birth' })).toBeVisible();
        await expect(month(page)).toHaveText(/01 - January/);
        await expect(dayField(page)).toHaveValue('19');
        await expect(yearField(page)).toHaveValue('2000');
        await expect(dayField(page)).toHaveAttribute('inputmode', 'numeric');
    },
    typing: async ({ page }) => {
        await mount(page, memorable(''));
        await record(page);
        await dayField(page).pressSequentially('7');
        expect(await lastChange(page)).toEqual({ month: '', day: '7', year: '', value: '' });

        await yearField(page).pressSequentially('x');
        expect(await lastChange(page)).toEqual({ month: '', day: '7', year: '', value: '' });
        await expect(yearField(page)).toHaveValue('');
    },
    'choose-month': async ({ page }) => {
        await mount(page, memorable('day="19" year="2000"'));
        await record(page);
        await month(page).click();
        await page.getByRole('option', { name: '03 - March' }).click();
        expect(await lastChange(page)).toEqual({ month: '03', day: '19', year: '2000', value: '2000-03-19' });
    },
    'to-date': async ({ page }) => {
        await mount(page, memorable('month="02" day="30" year="2000"'));
        const iso = () => page.evaluate(() => document.querySelector('ptrn-date-memorable')!.valueAsIso);
        expect(await iso()).toBe('');
        await page.evaluate(() => (document.querySelector('ptrn-date-memorable')!.day = '29'));
        expect(await iso()).toBe('2000-02-29');
        await page.evaluate(() => (document.querySelector('ptrn-date-memorable')!.year = '20'));
        expect(await iso()).toBe('');
    },
    'axe-clean': async ({ page }) => {
        for (const html of [memorable(), ...Object.values(PRESETS)]) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-date-memorable').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
