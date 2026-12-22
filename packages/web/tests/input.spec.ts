import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { spec } from '../../react/src/components/Input/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/**
 * One input, `aria-label="Example label" name="input-name" value="text value"` unless `attributes` sets them, with
 * light-DOM content.
 */
const input = (attributes = '', content = '') => {
    const defaults = { 'aria-label': 'Example label', name: 'input-name', value: 'text value' };
    const own = Object.entries(defaults)
        .filter(([key]) => !new RegExp(`(^|\\s)${key}=`).test(attributes))
        .map(([key, value]) => `${key}="${value}"`);
    return `<ptrn-input ${[...own, attributes].join(' ')}>${content}</ptrn-input>`;
};

/** Mirrors the presets in `packages/react/src/components/Input/InputExample.tsx`, in a 320px column like the demo. */
const PRESETS = {
    Default: `<ptrn-input aria-label="Project name" placeholder="Website redesign"></ptrn-input>`,
    Currency: `<ptrn-input label="Balance" helper-text="Use the balance from your latest statement." name="currency" placeholder="0.00" type="number"><span slot="leading">$</span></ptrn-input>`,
    Percent: `<ptrn-input label="Growth rate" helper-text="The expected change over one year." name="percent" placeholder="0" type="number"><span slot="trailing">%</span></ptrn-input>`,
    Dimension: `<ptrn-input label="Land size" helper-text="Round to the nearest tenth of an acre." name="dimension" placeholder="0" type="number"><span slot="trailing">Acre(s)</span></ptrn-input>`,
    Error: `<ptrn-input label="Email address" error-message="Enter an email address" name="email" required></ptrn-input>`,
    'Mask: SSN': `<ptrn-input label="Social Security number" helper-text="For example, 123 45 6789" mask="ssn" name="ssn"></ptrn-input>`,
};

const column = (html: string) => `<div style="width: 320px">${html}</div>`;

const textbox = (page: import('@playwright/test').Page) => page.getByRole('textbox');
const container = (page: import('@playwright/test').Page) => page.locator('ptrn-input [data-ptrn="input"]').first();
const clearButton = (page: import('@playwright/test').Page) => page.locator('ptrn-input [data-clear-button]');

/** Collects the `detail.value` of every `ptrn-change`, and counts `change`. */
async function recordChanges(page: import('@playwright/test').Page) {
    await page.evaluate(() => {
        const log = { values: [] as unknown[], change: 0 };
        (window as unknown as { log: typeof log }).log = log;
        document.addEventListener('ptrn-change', (event) => log.values.push((event as CustomEvent).detail.value));
        document.addEventListener('change', () => (log.change += 1));
    });
    return () => page.evaluate(() => (window as unknown as { log: { values: unknown[]; change: number } }).log);
}

test.describe('ptrn-input', () => {
    test('submits its name and value with a form and resets to the value attribute', async ({ page }) => {
        await mount(page, `<form>${input()}<button type="reset">Reset</button></form>`);
        const entries = () => page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()]);
        expect(await entries()).toEqual([['input-name', 'text value']]);

        await textbox(page).fill('changed');
        expect(await entries()).toEqual([['input-name', 'changed']]);

        await page.getByRole('button', { name: 'Reset' }).click();
        await expect(textbox(page)).toHaveValue('text value');
        expect(await entries()).toEqual([['input-name', 'text value']]);
    });

    test('mirrors the native validity, so a required empty field blocks the form', async ({ page }) => {
        await mount(page, `<form>${input('required value=""')}</form>`);
        const valid = () =>
            page.evaluate(() => ({
                element: document.querySelector('ptrn-input')!.checkValidity(),
                form: document.querySelector('form')!.checkValidity(),
            }));
        expect(await valid()).toEqual({ element: false, form: false });
        await textbox(page).fill('filled');
        expect(await valid()).toEqual({ element: true, form: true });
    });

    test('a disabled fieldset disables it and leaves it out of the form data', async ({ page }) => {
        await mount(page, `<form><fieldset disabled>${input()}</fieldset></form>`);
        await expect(textbox(page)).toBeDisabled();
        expect(await page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()])).toEqual([]);
    });

    test('helper text describes the input; an error message replaces it and marks the input invalid', async ({
        page,
    }) => {
        await mount(
            page,
            `<ptrn-input label="Email address" helper-text="We never share it." name="email"></ptrn-input>`,
        );
        const field = page.getByRole('textbox', { name: 'Email address' });
        await expect(field).toHaveAccessibleDescription('We never share it.');
        await expect(field).not.toHaveAttribute('aria-invalid');

        await page.locator('ptrn-input').evaluate((el) => el.setAttribute('error-message', 'Enter an email address'));
        await expect(page.getByRole('alert')).toHaveText('Enter an email address');
        await expect(page.getByText('We never share it.')).toHaveCount(0);
        await expect(field).toHaveAttribute('aria-invalid', 'true');
        await expect(field).toHaveAttribute('aria-errormessage', 'error');
        await expect(container(page)).toHaveAttribute('data-invalid', '');
    });

    test('required adds " (Required)" to the label', async ({ page }) => {
        await mount(page, `<ptrn-input label="Email address" required label-trailing="Optional hint"></ptrn-input>`);
        await expect(page.getByRole('textbox', { name: 'Email address (Required)' })).toBeVisible();
        await expect(page.getByText('Optional hint')).toHaveAttribute('aria-hidden', 'true');
    });

    // autocomplete was documented and typed as only off and on, so a field could not say it holds a name, an email or a
    // phone number.
    test('passes an autocomplete token naming the field purpose to the input, and is off by default', async ({
        page,
    }) => {
        await mount(page, input());
        await expect(textbox(page)).toHaveAttribute('autocomplete', 'off');
        await mount(page, input('autocomplete="shipping postal-code"'));
        await expect(textbox(page)).toHaveAttribute('autocomplete', 'shipping postal-code');
        await page.locator('ptrn-input').evaluate((el) => ((el as HTMLInputElement).autocomplete = 'email'));
        await expect(textbox(page)).toHaveAttribute('autocomplete', 'email');
    });

    test('setting value from code fires no event', async ({ page }) => {
        await mount(page, input());
        const log = await recordChanges(page);
        await page.locator('ptrn-input').evaluate((el) => ((el as HTMLInputElement).value = 'from code'));
        await expect(textbox(page)).toHaveValue('from code');
        expect(await log()).toEqual({ values: [], change: 0 });
    });

    test('the clear button shows only while the field has focus, at the size of the field', async ({ page }) => {
        await mount(page, column(input('size="large"')));
        await expect(clearButton(page)).toBeHidden();
        await textbox(page).focus();
        await expect(clearButton(page)).toBeVisible();
        const [box, field] = [await clearButton(page).boundingBox(), await container(page).boundingBox()];
        expect(box?.height).toBe(48);
        expect(field?.height).toBe(48);
    });
});

describeBehaviors(spec, {
    'renders-value': async ({ page }) => {
        await mount(page, input('placeholder="Type here"'));
        await expect(textbox(page)).toHaveValue('text value');
        await expect(textbox(page)).toHaveAttribute('name', 'input-name');
        await expect(textbox(page)).toHaveAttribute('placeholder', 'Type here');

        await mount(page, input('type="email"'));
        await expect(textbox(page)).toHaveAttribute('type', 'email');
    },
    typing: async ({ page }) => {
        await mount(page, input('value=""'));
        const log = await recordChanges(page);
        await textbox(page).pressSequentially('ab');
        expect(await log()).toEqual({ values: ['a', 'ab'], change: 2 });
        await expect(page.locator('ptrn-input')).toHaveJSProperty('value', 'ab');
    },
    'clear-button': async ({ page }) => {
        await mount(page, input());
        const log = await recordChanges(page);
        await textbox(page).focus();
        // It was a second Tab stop after every filled field.
        await expect(clearButton(page)).toHaveAttribute('tabindex', '-1');
        await page.getByRole('button', { name: 'Clear' }).click();
        await expect(textbox(page)).toHaveValue('');
        await expect(textbox(page)).toBeFocused();
        expect((await log()).values).toEqual(['']);
        await expect(clearButton(page)).toHaveCount(0);
    },
    'no-clear-button': async ({ page }) => {
        for (const attributes of ['value=""', 'hide-clear-button', 'disabled', 'readonly']) {
            await mount(page, input(attributes));
            await textbox(page).focus();
            await expect(clearButton(page), attributes).toHaveCount(0);
        }
    },
    'leading-trailing': async ({ page }) => {
        await mount(page, column(input('', '<span slot="leading">$</span><span slot="trailing">%</span>')));
        const leading = await page.getByText('$').boundingBox();
        const field = await textbox(page).boundingBox();
        const trailing = await page.getByText('%').boundingBox();
        expect(leading!.x + leading!.width).toBeLessThanOrEqual(field!.x);
        expect(field!.x + field!.width).toBeLessThanOrEqual(trailing!.x);
    },
    states: async ({ page }) => {
        await mount(page, input('disabled'));
        await expect(textbox(page)).toBeDisabled();
        await expect(container(page)).toHaveAttribute('data-disabled', '');

        await mount(page, input('readonly'));
        await expect(textbox(page)).toHaveAttribute('readonly', '');
        await expect(container(page)).toHaveAttribute('data-readonly', '');

        await mount(page, input('invalid'));
        await expect(textbox(page)).toHaveAttribute('aria-invalid', 'true');
        await expect(container(page)).toHaveAttribute('data-invalid', '');
    },
    labelled: async ({ page }) => {
        await mount(page, `<ptrn-input label="Email address" name="email"></ptrn-input>`);
        const field = page.getByRole('textbox', { name: 'Email address' });
        await expect(field).toBeVisible();
        await expect(field).not.toHaveAttribute('aria-label');

        await mount(page, input('aria-label="Search"'));
        await expect(page.getByRole('textbox', { name: 'Search' })).toBeVisible();

        await mount(page, `<ptrn-input name="unnamed"></ptrn-input>`);
        await expect(textbox(page)).toHaveAccessibleName('');
    },
    'character-count': async ({ page }) => {
        await mount(page, input('maxlength="5"'));
        await expect(textbox(page)).toHaveAttribute('maxlength', '5');
        await expect(page.locator('ptrn-input [data-ptrn-utility="character-count"]')).toHaveCount(0);

        await mount(page, input('maxlength="5" show-character-count value="abc"'));
        await expect(textbox(page)).not.toHaveAttribute('maxlength', /.*/);
        await expect(textbox(page)).toHaveAccessibleDescription('You can enter up to 5 characters');
        await expect(page.getByText('2 characters left')).toBeVisible();
        await expect(textbox(page)).not.toHaveAttribute('aria-invalid', /.*/);

        await textbox(page).fill('abcdefg');
        await expect(page.getByText('2 characters over limit')).toBeVisible();
        await expect(textbox(page)).toHaveValue('abcdefg');
        await expect(textbox(page)).toHaveAttribute('aria-invalid', 'true');
        await expect(container(page)).toHaveAttribute('data-invalid');
        await expect(page.locator('ptrn-input [data-character-count-status]')).toHaveText('2 characters over limit');
    },
    'validation-checklist': async ({ page }) => {
        await mount(page, input('requirements-heading="Code requirements" value="abc1"'));
        await page.evaluate(() => {
            document.querySelector('ptrn-input')!.requirements = [
                { label: 'One number', test: /\d/ },
                { label: 'One uppercase letter', test: /[A-Z]/ },
            ];
        });
        await expect(textbox(page)).toHaveAttribute('aria-describedby', /validation-checklist/);
        await expect(page.getByRole('list', { name: 'Code requirements' })).toBeVisible();
        const items = page.getByRole('listitem');
        await expect(items.nth(0)).toHaveAttribute('data-met');
        await expect(items.nth(1)).not.toHaveAttribute('data-met');

        await textbox(page).fill('Abc1');
        await expect(items.nth(1)).toHaveAttribute('data-met');
        await expect(items.nth(1)).toHaveText(/One uppercase letter\s*, met/);
    },
    mask: async ({ page }) => {
        await mount(page, column(input('mask="phone" value=""')));
        const values = await recordChanges(page);
        const mask = page.locator('ptrn-input [data-ptrn-utility="input-mask"]');

        await expect(mask).toHaveAttribute('aria-hidden', 'true');
        await expect(mask).toHaveText('___-___-____');

        await textbox(page).pressSequentially('12a34');
        await expect(textbox(page)).toHaveValue('123-4');
        expect((await values()).values.at(-1)).toBe('123-4');
        await expect(textbox(page)).toHaveAttribute('inputmode', 'numeric');
        await expect(textbox(page)).toHaveAttribute('maxlength', '12');
        expect(await mask.evaluate((el) => el.textContent)).toBe('123-4__-____');

        await mount(page, column(input('mask="99/99" value=""')));
        await textbox(page).pressSequentially('1226');
        await expect(textbox(page)).toHaveValue('12/26');
    },
    'axe-clean': async ({ page }) => {
        for (const html of [...Object.values(PRESETS), input()]) {
            await mount(page, column(html));
            // Focused, so the clear button is in the tree too.
            await page.locator('ptrn-input input').first().focus();
            const results = await new AxeBuilder({ page }).include('ptrn-input').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
