import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/ComboBox/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const FRUITS = [
    'Apple',
    'Apricot',
    'Avocado',
    'Banana',
    'Blackberry',
    'Blueberry',
    'Cantaloupe',
    'Cherry',
    'Cranberry',
    'Date',
    'Fig',
    'Grape',
    'Grapefruit',
    'Kiwi',
    'Lemon',
    'Lime',
    'Mango',
    'Nectarine',
    'Orange',
    'Papaya',
    'Peach',
    'Pear',
    'Pineapple',
    'Plum',
    'Raspberry',
    'Strawberry',
    'Watermelon',
];

/** A combo box named "Fruit" with the fruits as options, plus `attributes`, and a button above it (clear of the list). */
const comboBox = (attributes = '') =>
    `<!doctype html><button type="button">Elsewhere</button><div style="width: 320px"><ptrn-combo-box aria-label="Fruit" name="fruit" ${attributes}>${FRUITS.map(
        (label) => `<option value="${label.toLowerCase()}">${label}</option>`,
    ).join('')}</ptrn-combo-box></div>`;

const field = (page: Page) => page.getByRole('combobox', { name: 'Fruit' });
const isOpen = async (page: Page) => (await field(page).getAttribute('aria-expanded')) === 'true';
const optionLabels = (page: Page) =>
    page
        .getByRole('option')
        .filter({ hasNot: page.locator('[data-ptrn="no-items-found"]') })
        .allTextContents()
        .then((labels) => labels.map((label) => label.trim()));

/** Collects the `detail` of every `ptrn-change`. */
async function recordChanges(page: Page) {
    await page.evaluate(() => {
        const seen: unknown[] = [];
        (window as unknown as { seen: unknown[] }).seen = seen;
        document.addEventListener('ptrn-change', (event) => seen.push((event as CustomEvent).detail));
    });
    return () => page.evaluate(() => (window as unknown as { seen: { value: string; option?: object }[] }).seen);
}

describeBehaviors(spec, {
    combobox: async ({ page }) => {
        await mount(page, comboBox('value="cherry"'));

        await expect(field(page)).toHaveAttribute('aria-autocomplete', 'list');
        expect(await isOpen(page)).toBe(false);
        await expect(field(page)).toHaveValue('Cherry');
    },
    filters: async ({ page }) => {
        await mount(page, comboBox());

        await field(page).pressSequentially('ap');

        expect(await isOpen(page)).toBe(true);
        expect(await optionLabels(page)).toEqual(['Apple', 'Apricot', 'Grape', 'Grapefruit', 'Papaya', 'Pineapple']);
    },
    'no-results': async ({ page }) => {
        await mount(page, comboBox());

        await field(page).pressSequentially('zzz');

        await expect(page.getByRole('option', { name: 'No results found' })).toHaveAttribute('aria-disabled', 'true');
    },
    choose: async ({ page }) => {
        await mount(page, comboBox());
        const changes = await recordChanges(page);

        await field(page).pressSequentially('blu');
        await page.getByRole('option', { name: 'Blueberry' }).click();

        expect((await changes()).at(-1)).toEqual({
            value: 'blueberry',
            option: { value: 'blueberry', label: 'Blueberry' },
        });
        await expect(field(page)).toHaveValue('Blueberry');
        expect(await isOpen(page)).toBe(false);

        await field(page).fill('');
        await field(page).pressSequentially('pe');
        await field(page).press('ArrowDown');
        const peach = await page.getByRole('option', { name: 'Peach' }).getAttribute('id');
        await expect(field(page)).toHaveAttribute('aria-activedescendant', peach!);
        await field(page).press('ArrowDown');
        await field(page).press('Enter');

        expect((await changes()).at(-1)?.value).toBe('pear');
        await expect(field(page)).toHaveValue('Pear');
    },
    'enter-exact-match': async ({ page }) => {
        await mount(page, comboBox());
        const changes = await recordChanges(page);

        await field(page).pressSequentially('lime');
        await field(page).press('Enter');

        expect((await changes()).at(-1)?.value).toBe('lime');
        await expect(field(page)).toHaveValue('Lime');
    },
    'resets-on-leave': async ({ page }) => {
        await mount(page, comboBox('value="plum"'));
        const changes = await recordChanges(page);

        await field(page).fill('');
        await field(page).pressSequentially('xyz');
        await field(page).press('Escape');
        await expect(field(page)).toHaveValue('Plum');
        expect(await isOpen(page)).toBe(false);

        await field(page).fill('');
        await field(page).pressSequentially('mango');
        await page.getByRole('button', { name: 'Elsewhere' }).click();
        await expect(field(page)).toHaveValue('Plum');
        expect(await changes()).toEqual([]);
    },
    toggle: async ({ page }) => {
        await mount(page, comboBox('value="kiwi"'));
        const toggle = page.getByRole('button', { name: 'Toggle the dropdown list' });

        await toggle.click();
        expect(await isOpen(page)).toBe(true);
        expect(await optionLabels(page)).toHaveLength(FRUITS.length);
        const kiwi = await page.getByRole('option', { name: 'Kiwi' }).getAttribute('id');
        await expect(field(page)).toHaveAttribute('aria-activedescendant', kiwi!);
        await expect(field(page)).toBeFocused();

        await toggle.click();
        expect(await isOpen(page)).toBe(false);
    },
    clear: async ({ page }) => {
        await mount(page, comboBox('value="fig"'));
        const changes = await recordChanges(page);

        await page.getByRole('button', { name: 'Clear the select contents' }).click();

        expect((await changes()).at(-1)?.value).toBe('');
        await expect(field(page)).toHaveValue('');
        await expect(field(page)).toBeFocused();
    },
    'form-value': async ({ page }) => {
        await mount(page, `<form>${comboBox('value="date"')}</form>`);

        expect(await page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()])).toEqual([
            ['fruit', 'date'],
        ]);
    },
    'disabled-readonly': async ({ page }) => {
        await mount(page, comboBox('disabled'));
        await field(page).click({ force: true });
        expect(await isOpen(page)).toBe(false);

        await mount(page, comboBox('readonly'));
        await field(page).click();
        await field(page).press('ArrowDown');
        expect(await isOpen(page)).toBe(false);
    },
    'axe-clean': async ({ page }) => {
        await mount(page, comboBox());
        let results = await new AxeBuilder({ page }).include('ptrn-combo-box').analyze();
        expect(results.violations).toEqual([]);

        await field(page).pressSequentially('b');
        await field(page).press('ArrowDown');
        await expect(page.getByRole('listbox')).toBeVisible();
        results = await new AxeBuilder({ page }).include('ptrn-combo-box').analyze();
        expect(results.violations).toEqual([]);
    },
});
