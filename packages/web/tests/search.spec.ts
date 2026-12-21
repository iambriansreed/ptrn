import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/Search/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const ITEMS = ['Apple pie', 'Apple tart', 'Banana split', 'Cherry tart'];

/** A search named "Desserts" with the four items, plus `attributes`. */
const search = (attributes = '', items = ITEMS) =>
    `<div style="width: 320px"><ptrn-search aria-label="Desserts" name="dessert" ${attributes}>${items
        .map((label) => `<ptrn-search-item label="${label}"></ptrn-search-item>`)
        .join('')}</ptrn-search></div>`;

const DESSERTS = [
    'Apple pie',
    'Banana split',
    'Cherry tart',
    'Dragonfruit sorbet',
    'Elderberry jam',
    'Fig crumble',
    'Grape soda',
    'Honeydew smoothie',
    'Ice cream sandwich',
    'Jackfruit pudding',
];

/** Mirrors `packages/react/src/components/Search/SearchExample.tsx` (its default items) and the field case. */
const PRESETS = {
    Default: search('aria-label="Search desserts"', DESSERTS),
    Field: `<div style="width: 320px"><ptrn-search label="Dessert" helper-text="Search the menu" name="dessert">${DESSERTS.map(
        (label) => `<ptrn-search-item label="${label}"></ptrn-search-item>`,
    ).join('')}</ptrn-search></div>`,
};

const field = (page: Page) => page.getByRole('combobox', { name: 'Desserts' });
const listbox = (page: Page) => page.getByRole('listbox', { name: 'Search results' });
const active = (page: Page) =>
    page.locator('ptrn-search').evaluate((host) => {
        const input = host.shadowRoot!.querySelector('input')!;
        const id = input.getAttribute('aria-activedescendant');
        return id ? host.shadowRoot!.getElementById(id)?.textContent?.trim() : null;
    });
const options = (page: Page) => page.getByRole('option').filter({ hasNot: page.locator('[aria-disabled]') });

/** Collects the `detail` of every `ptrn-change`. */
async function recordChanges(page: Page) {
    await page.evaluate(() => {
        const seen: unknown[] = [];
        (window as unknown as { seen: unknown[] }).seen = seen;
        document.addEventListener('ptrn-change', (event) => seen.push((event as CustomEvent).detail));
    });
    return () => page.evaluate(() => (window as unknown as { seen: { value: string; item?: object }[] }).seen);
}

test.describe('ptrn-search', () => {
    test('submits the text with a form', async ({ page }) => {
        await mount(page, `<form>${search()}</form>`);
        await field(page).fill('Apple');
        expect(await page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()])).toEqual([
            ['dessert', 'Apple'],
        ]);
    });

    test('the list sits under the field at its width, and closes when focus leaves', async ({ page }) => {
        await mount(page, `<button>Before</button>${search()}`);
        await field(page).pressSequentially('a');
        await expect(listbox(page)).toBeVisible();
        const box = (await page.locator('ptrn-search [data-ptrn="input"]').boundingBox())!;
        const list = (await listbox(page).boundingBox())!;
        expect(list.width).toBeCloseTo(box.width, 0);
        expect(list.y).toBeCloseTo(box.y + box.height + 4, 0);

        await page.getByRole('button', { name: 'Before' }).click();
        await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(listbox(page)).toBeHidden();
    });

    test('the list opens above the field when there is no room below', async ({ page }) => {
        await page.setViewportSize({ width: 800, height: 400 });
        await mount(page, `<div style="position: fixed; bottom: 8px; left: 8px">${search()}</div>`);
        await field(page).pressSequentially('a');
        const box = (await page.locator('ptrn-search [data-ptrn="input"]').boundingBox())!;
        const list = (await listbox(page).boundingBox())!;
        expect(list.y + list.height).toBeCloseTo(box.y - 4, 0);
    });

    test('ArrowDown opens every result from an empty field', async ({ page }) => {
        await mount(page, search());
        await field(page).focus();
        await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
        await page.keyboard.press('ArrowDown');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'true');
        await expect(options(page)).toHaveCount(4);
        expect(await active(page)).toBe('Apple pie');
    });

    test('scroll-limit caps the list height', async ({ page }) => {
        await mount(page, search('scroll-limit="2"'));
        await field(page).focus();
        await page.keyboard.press('ArrowDown');
        const list = (await listbox(page).boundingBox())!;
        expect(list.height).toBeLessThanOrEqual(2 * 52 + 2);
        expect(await listbox(page).evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    });
});

describeBehaviors(spec, {
    combobox: async ({ page }) => {
        await mount(page, search());
        await expect(field(page)).toHaveAttribute('aria-autocomplete', 'list');
        await expect(field(page)).toHaveAttribute('aria-haspopup', 'listbox');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(field(page)).not.toHaveAttribute('aria-controls');
        await expect(field(page)).toHaveAttribute('placeholder', 'Search');
    },
    filters: async ({ page }) => {
        await mount(page, search());
        await field(page).pressSequentially('TART');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'true');
        await expect(listbox(page)).toBeVisible();
        await expect(field(page)).toHaveAttribute('aria-controls', (await listbox(page).getAttribute('id'))!);
        await expect(options(page)).toHaveText(['Apple tart', 'Cherry tart']);
        expect(await active(page)).toBe('Apple tart');
    },
    'text-editing': async ({ page }) => {
        await mount(page, search());
        await field(page).pressSequentially('Cherry tart');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.type('s');
        await expect(field(page)).toHaveValue('Cherry start');
        await page.keyboard.press('Space');
        await expect(field(page)).toHaveValue('Cherry s tart');
    },
    'arrow-keys': async ({ page }) => {
        await mount(page, search());
        await field(page).pressSequentially('a');
        expect(await active(page)).toBe('Apple pie');
        await page.keyboard.press('ArrowDown');
        expect(await active(page)).toBe('Apple tart');
        await page.keyboard.press('ArrowUp');
        expect(await active(page)).toBe('Apple pie');
        await page.keyboard.press('ArrowUp');
        expect(await active(page)).toBe('Cherry tart');
    },
    choose: async ({ page }) => {
        await mount(page, search());
        const log = await recordChanges(page);
        await field(page).pressSequentially('cher');
        expect(await active(page)).toBe('Cherry tart');
        await page.keyboard.press('Enter');
        await expect(field(page)).toHaveValue('Cherry tart');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
        expect((await log()).at(-1)).toEqual({ value: 'Cherry tart', item: { label: 'Cherry tart' } });

        await field(page).fill('');
        await field(page).pressSequentially('ban');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'true');
        await page.getByRole('option', { name: 'Banana split' }).click();
        await expect(field(page)).toHaveValue('Banana split');
        await expect(field(page)).toBeFocused();
        await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
        expect((await log()).at(-1)).toEqual({ value: 'Banana split', item: { label: 'Banana split' } });
    },
    'escape-closes': async ({ page }) => {
        await mount(page, search());
        await field(page).pressSequentially('a');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Escape');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(field(page)).toBeFocused();
        await page.keyboard.type('p');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'true');
    },
    'no-results': async ({ page }) => {
        await mount(page, search('no-results-message="Try another dessert"'));
        await field(page).pressSequentially('zzz');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'true');
        await expect(listbox(page).getByText('No results found')).toBeVisible();
        await expect(listbox(page).getByText('Try another dessert')).toBeVisible();
        const row = page.getByRole('option', { name: /No results found/ });
        await expect(row).toHaveAttribute('aria-disabled', 'true');
        expect(await active(page)).toContain('No results found');
        const live = page.locator('ptrn-search [aria-live]');
        await expect(live).toHaveText('No results found');
        await expect(live).toHaveAttribute('aria-live', 'assertive');

        // Without items it is a plain search field: every query used to show and announce "No results found".
        await mount(page, search('no-results-message="Try another dessert"', []));
        await field(page).pressSequentially('zzz');
        await expect(field(page)).toHaveValue('zzz');
        await page.keyboard.press('ArrowDown');
        await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(field(page)).not.toHaveAttribute('aria-activedescendant');
        await expect(listbox(page)).toBeHidden();
        await expect(page.getByText('No results found')).toHaveCount(0);
        await expect(page.locator('ptrn-search [aria-live]')).toHaveText('');
    },
    landmark: async ({ page }) => {
        await mount(page, search());

        await expect(page.getByRole('search').getByRole('combobox', { name: 'Desserts' })).toBeVisible();
    },
    'submit-button': async ({ page }) => {
        await mount(page, search());
        await expect(page.getByRole('button', { name: 'Search' })).toHaveText('Search');

        await mount(page, search('size="small" submit-label="Find"'));
        const small = page.getByRole('button', { name: 'Find' });
        await expect(small).toBeVisible();
        await expect(small).toHaveText('');

        await mount(page, search('hide-submit-button'));
        await expect(page.getByRole('button', { name: 'Search' })).toHaveCount(0);
    },
    submit: async ({ page }) => {
        await mount(page, `<form>${search('', [])}</form>`);
        await page.evaluate(() => {
            const seen: string[] = [];
            (window as unknown as { submits: string[] }).submits = seen;
            document.addEventListener('ptrn-submit', (event) => seen.push((event as CustomEvent).detail.value));
            document.querySelector('form')!.addEventListener('submit', (event) => {
                event.preventDefault();
                seen.push('form');
            });
        });
        const submits = () => page.evaluate(() => (window as unknown as { submits: string[] }).submits);

        await field(page).fill('pie');
        await page.getByRole('button', { name: 'Search' }).click();
        expect(await submits()).toEqual(['pie', 'form']);

        await field(page).press('Enter');
        expect(await submits()).toEqual(['pie', 'form', 'pie', 'form']);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            let results = await new AxeBuilder({ page }).include('ptrn-search').analyze();
            expect(results.violations).toEqual([]);

            await page.getByRole('combobox').pressSequentially('a');
            await expect(page.getByRole('listbox')).toBeVisible();
            results = await new AxeBuilder({ page }).include('ptrn-search').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
