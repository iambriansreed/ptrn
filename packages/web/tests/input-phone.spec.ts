import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/InputPhone/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** A national phone field in the UK, `name="phone"`, plus `attributes`, in a 320px column. */
const national = (attributes = '') =>
    `<div style="width: 320px"><ptrn-input-phone country-code="GB" name="phone" ${attributes}></ptrn-input-phone></div>`;

/** The same field with `international`, so it has the country button and its list. */
const phone = (attributes = '') => national(`international ${attributes}`);

/** Mirrors `packages/react/src/components/InputPhone/InputPhoneExample.tsx` and its usage example. */
const PRESETS = {
    Default: phone('aria-label="Phone number"'),
    Field: `<div style="width: 320px"><ptrn-input-phone label="Phone number" helper-text="Include the area code." country-code="US" name="example-name" value="(202) 555-0142"></ptrn-input-phone></div>`,
    Small: phone('size="small" value="07700 900123"'),
    Disabled: phone('disabled value="07700 900123"'),
};

const input = (page: Page) => page.getByRole('textbox');
const button = (page: Page) => page.getByRole('combobox');
const listbox = (page: Page) => page.getByRole('listbox', { name: 'Select country code' });
const options = (page: Page) => page.locator('ptrn-input-phone [role="option"]');
const optionFor = (page: Page, country: string) =>
    options(page).filter({ has: page.locator('[data-text]', { hasText: new RegExp(`^${country}$`) }) });
const container = (page: Page) => page.locator('ptrn-input-phone [data-ptrn="input"]');
const active = (page: Page) =>
    page.locator('ptrn-input-phone').evaluate((host) => {
        const id = host.shadowRoot!.querySelector('[role="combobox"]')!.getAttribute('aria-activedescendant');
        return id ? host.shadowRoot!.getElementById(id)?.querySelector('[data-text]')?.textContent : null;
    });

/** Collects the `detail` of every `ptrn-change`. */
async function recordChanges(page: Page) {
    await page.evaluate(() => {
        const seen: unknown[] = [];
        (window as unknown as { seen: unknown[] }).seen = seen;
        document.addEventListener('ptrn-change', (event) => seen.push((event as CustomEvent).detail));
    });
    return () => page.evaluate(() => (window as unknown as { seen: { value: string; countryCode: string }[] }).seen);
}

test.describe('ptrn-input-phone', () => {
    test('submits the number and the country with a form, and resets both', async ({ page }) => {
        await mount(page, `<form>${phone('value="07700 900123"')}<button type="reset">Reset</button></form>`);
        const entries = () => page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()]);
        expect(await entries()).toEqual([
            ['phone', '07700 900123'],
            ['phone-country-code', 'GB'],
        ]);
        await button(page).click();
        await optionFor(page, 'Ukraine').click();
        expect(await entries()).toEqual([
            ['phone', '07700 900123'],
            ['phone-country-code', 'UA'],
        ]);
        await page.getByRole('button', { name: 'Reset' }).click();
        await expect(button(page)).toHaveText('+44');
    });

    test('a label names the input and the helper text describes it', async ({ page }) => {
        await mount(page, PRESETS.Field);
        await expect(input(page)).toHaveAccessibleName('Phone number');
        await expect(input(page)).toHaveAccessibleDescription('Include the area code.');
    });

    test('without a country it guesses from the locale, and US by default', async ({ page }) => {
        await mount(page, '<ptrn-input-phone international name="phone"></ptrn-input-phone>');
        const expected = await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().locale.split('-')[1]);
        await expect(button(page)).toHaveText(expected === 'GB' ? '+44' : '+1');
    });

    test('the list closes when focus leaves the element', async ({ page }) => {
        await mount(page, `<button>Before</button>${phone()}`);
        await button(page).click();
        await expect(listbox(page)).toBeVisible();
        await page.getByRole('button', { name: 'Before' }).click();
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
    });
});

describeBehaviors(spec, {
    'renders-input': async ({ page }) => {
        await mount(page, phone('required value="(202) 555-0142"'));
        await expect(input(page)).toHaveValue('(202) 555-0142');
        await expect(input(page)).toHaveAttribute('name', 'phone');
        await expect(input(page)).toHaveAttribute('required', '');
        expect(
            await page
                .locator('ptrn-input-phone')
                .evaluate((host) => !!host.shadowRoot!.querySelector('[data-ptrn="input-phone"] input')),
        ).toBe(true);
    },
    // The input used to force autocomplete off, so the browser could not fill in the user's own number.
    autocomplete: async ({ page }) => {
        await mount(page, phone());
        await expect(input(page)).toHaveAttribute('autocomplete', 'tel-national');

        await mount(page, phone('autocomplete="off"'));
        await expect(input(page)).toHaveAttribute('autocomplete', 'off');
        await page
            .locator('ptrn-input-phone')
            .evaluate((el) => ((el as HTMLElement & { autocomplete: string }).autocomplete = 'work tel-national'));
        await expect(input(page)).toHaveAttribute('autocomplete', 'work tel-national');
    },
    'country-button': async ({ page }) => {
        await mount(page, phone());
        // The name says which country is chosen; the button shows only the flag and calling code.
        await expect(button(page)).toHaveAccessibleName('Country code, United Kingdom +44');
        await expect(button(page)).toHaveAttribute('aria-haspopup', 'listbox');
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(button(page)).not.toHaveAttribute('aria-controls');
        await expect(button(page)).toHaveText('+44');
        await expect(button(page).getByText('+44')).toHaveAttribute('aria-hidden', 'true');
        await expect(page.locator('ptrn-input-phone [role="listbox"]')).toHaveCount(0);

        await mount(page, phone().replace('country-code="GB"', 'country-code="FR"'));
        await expect(button(page)).toHaveText('+33');
    },
    'opens-on-click': async ({ page }) => {
        await mount(page, phone());
        await button(page).click();
        await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
        await expect(button(page)).toBeFocused();
        await expect(listbox(page)).toBeVisible();
        const id = (await listbox(page).getAttribute('id'))!;
        await expect(button(page)).toHaveAttribute('aria-controls', id);
        await expect(button(page)).toHaveAttribute('aria-owns', id);
        // It opens on the chosen country, and lists the countries by name rather than by code.
        expect(await active(page)).toBe('United Kingdom');
        await expect(optionFor(page, 'United Kingdom')).toHaveAttribute('data-active', '');
        await expect(optionFor(page, 'United Kingdom')).toBeInViewport();
        // Only the rows around it are in the page, each placed in the whole list by aria-setsize and aria-posinset.
        const count = await options(page).count();
        expect(count).toBeLessThan(40);
        const places = await options(page).evaluateAll((rows) =>
            rows.map((row) => [row.getAttribute('aria-posinset'), row.getAttribute('aria-setsize')]),
        );
        const first = Number(places[0][0]);
        const total = Number(places[0][1]);
        expect(total).toBeGreaterThan(200);
        expect(places).toEqual(places.map((_, index) => [String(first + index), String(total)]));
        const names = await options(page).locator('[data-text]').allTextContents();
        expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
        // Scrolling to the top renders the rows there.
        await listbox(page).evaluate((list) => list.scrollTo({ top: 0 }));
        await expect(options(page).first()).toHaveAttribute('aria-posinset', '1');
        await expect(options(page).first().locator('[data-text]')).toHaveText('Afghanistan');
        await expect(options(page).first()).toBeInViewport();
        // And scrolling to the bottom, the last.
        await listbox(page).evaluate((list) => list.scrollTo({ top: list.scrollHeight }));
        await expect(options(page).last()).toHaveAttribute('aria-posinset', String(total));
        await expect(options(page).last()).toBeInViewport();
        await listbox(page).evaluate((list) => list.scrollTo({ top: 0 }));
        await page.keyboard.press('Escape');
        await button(page).click();
        await expect(optionFor(page, 'United Kingdom')).toBeInViewport();
        await expect(page.locator('ptrn-input-phone [role="option"][aria-selected="true"] [data-text]')).toHaveText([
            'United Kingdom',
        ]);
        await expect(optionFor(page, 'United Kingdom')).toContainText('(+44)');
    },
    'choose-country': async ({ page }) => {
        await mount(page, phone());
        const log = await recordChanges(page);
        await button(page).click();
        await optionFor(page, 'Ukraine').click();
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(page.locator('ptrn-input-phone [role="listbox"]')).toHaveCount(0);
        await expect(button(page)).toHaveText('+380');
        const live = page.locator('ptrn-input-phone [aria-live]');
        await expect(live).toHaveText('Selected country code Ukraine');
        await expect(live).toHaveAttribute('aria-live', 'polite');
        await expect(input(page)).toBeFocused();
        // The country alone fires nothing; it travels with the next value.
        expect(await log()).toEqual([]);
        await page.keyboard.type('6');
        expect(await log()).toEqual([{ value: '6', countryCode: 'UA' }]);
    },
    keyboard: async ({ page }) => {
        await mount(page, phone());
        await page.keyboard.press('Tab');
        await expect(button(page)).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
        expect(await active(page)).toBe('United Kingdom');
        await page.keyboard.press('Escape');
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(button(page)).toBeFocused();

        await page.keyboard.press('Space');
        await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Escape');
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');

        await page.keyboard.press('ArrowDown');
        await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
        expect(await active(page)).toBe('United Kingdom');
        await page.keyboard.press('ArrowDown');
        const next = await active(page);
        expect(next).not.toBe('United Kingdom');
        await page.keyboard.press('ArrowUp');
        expect(await active(page)).toBe('United Kingdom');

        // Letters jump to the first country whose name starts with them; the same letter again steps on.
        await page.keyboard.press('m');
        const firstM = await active(page);
        expect(firstM).toMatch(/^M/);
        await page.keyboard.press('m');
        expect(await active(page)).not.toBe(firstM);
        expect(await active(page)).toMatch(/^M/);

        // Wraps from the first country to the last. A pause first, or "a" would extend the search to "ma".
        await page.waitForTimeout(600);
        await page.keyboard.press('a');
        expect(await active(page)).toBe('Afghanistan');
        await page.keyboard.press('ArrowUp');
        expect(await active(page)).toBe((await options(page).locator('[data-text]').allTextContents()).at(-1));
        await page.keyboard.press('Enter');
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(input(page)).toBeFocused();
    },
    'outside-click-closes': async ({ page }) => {
        await mount(page, `<p>Outside</p>${phone()}`);
        await button(page).click();
        await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
        await page.getByText('Outside').click();
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
    },
    'formats-as-typed': async ({ page }) => {
        await mount(page, phone('country-code="US"').replace('country-code="GB" ', ''));
        let log = await recordChanges(page);
        await input(page).pressSequentially('2025550142');
        await expect(input(page)).toHaveValue('(202) 555-0142');
        expect((await log()).slice(0, 4)).toEqual([
            { value: '2', countryCode: 'US' },
            { value: '20', countryCode: 'US' },
            { value: '(202)', countryCode: 'US' },
            { value: '(202) 5', countryCode: 'US' },
        ]);
        expect((await log()).at(-1)).toEqual({ value: '(202) 555-0142', countryCode: 'US' });

        await mount(page, phone('country-code="US" disable-formatting').replace('country-code="GB" ', ''));
        log = await recordChanges(page);
        await input(page).pressSequentially('2025550142');
        await expect(input(page)).toHaveValue('2025550142');
        expect((await log()).at(-1)).toEqual({ value: '2025550142', countryCode: 'US' });
    },
    'digits-only': async ({ page }) => {
        await mount(page, phone());
        const log = await recordChanges(page);
        await input(page).pressSequentially('ab');
        await expect(input(page)).toHaveValue('');
        expect(await log()).toEqual([]);
        await input(page).pressSequentially('7');
        expect(await log()).toEqual([{ value: '7', countryCode: 'GB' }]);
    },
    'phone-keypad': async ({ page }) => {
        await mount(page, phone());
        await expect(input(page)).toHaveAttribute('inputmode', 'tel');
        expect(
            await page
                .locator('ptrn-input-phone')
                .evaluate((host) => [...host.shadowRoot!.querySelectorAll('[inputmode]')].map((el) => el.tagName)),
        ).toEqual(['INPUT']);
    },
    shortcuts: async ({ page }) => {
        await mount(page, phone());
        await input(page).click();
        await page.keyboard.type('a');
        await expect(input(page)).toHaveValue('');
        // Ctrl+V and Cmd+V reach the browser's paste instead of being filtered out as the letter v.
        const prevented = await input(page).evaluate((field) =>
            ['ctrlKey', 'metaKey', 'altKey'].map((modifier) => {
                const keydown = new KeyboardEvent('keydown', {
                    key: 'v',
                    [modifier]: true,
                    bubbles: true,
                    cancelable: true,
                    composed: true,
                });
                field.dispatchEvent(keydown);
                return keydown.defaultPrevented;
            }),
        );
        expect(prevented).toEqual([false, false, false]);
        await input(page).evaluate((field) => {
            (field as HTMLInputElement).value = '0770';
            field.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
        });
        await page.keyboard.press('ControlOrMeta+a');
        expect(await input(page).evaluate((field) => (field as HTMLInputElement).selectionEnd)).toBe(4);
        expect(await input(page).evaluate((field) => (field as HTMLInputElement).selectionStart)).toBe(0);
    },
    'clear-button': async ({ page }) => {
        await mount(page, phone());
        await expect(page.getByRole('button', { name: 'Clear' })).toHaveCount(0);

        await mount(page, phone('value="07700 900123"'));
        const log = await recordChanges(page);
        await input(page).focus();
        await page.getByRole('button', { name: 'Clear' }).click();
        expect(await log()).toEqual([{ value: '', countryCode: 'GB' }]);
        await expect(input(page)).toBeFocused();

        // Tab leaves the field rather than stopping on the clear button.
        await page.keyboard.type('07700');
        await expect(page.getByRole('button', { name: 'Clear' })).toHaveAttribute('tabindex', '-1');
    },
    states: async ({ page }) => {
        await mount(page, phone('disabled'));
        await expect(input(page)).toBeDisabled();
        await expect(button(page)).toBeDisabled();
        await expect(button(page)).toHaveAttribute('aria-disabled', 'true');
        await expect(container(page)).toHaveAttribute('data-disabled', '');
        await button(page).click({ force: true });
        await expect(button(page)).toHaveAttribute('aria-expanded', 'false');

        await mount(page, phone('readonly'));
        await expect(input(page)).toHaveAttribute('readonly', '');
        await expect(button(page)).toBeDisabled();
        await expect(button(page)).toHaveAttribute('aria-readonly', 'true');
        await expect(container(page)).toHaveAttribute('data-readonly', '');

        await mount(page, phone('invalid size="small"'));
        await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
        await expect(container(page)).toHaveAttribute('data-invalid', '');
        await expect(container(page)).toHaveAttribute('data-size', 'small');
    },
    labelled: async ({ page }) => {
        await mount(page, phone());
        await expect(input(page)).toHaveAccessibleName('Phone number input');
        await mount(page, phone('aria-label="Mobile number"'));
        await expect(input(page)).toHaveAccessibleName('Mobile number');
        // Inside a field the label names the input in place of the default; an aria-label still wins.
        await mount(page, PRESETS.Field);
        await expect(input(page)).toHaveAccessibleName('Phone number');
        await expect(input(page)).not.toHaveAttribute('aria-label');
        await mount(page, phone('label="Phone number" aria-label="Mobile number"'));
        await expect(input(page)).toHaveAccessibleName('Mobile number');
        await mount(page, phone('helper-text="Include the area code." error-message="Enter a number"'));
        await expect(input(page)).toHaveAttribute('aria-errormessage', 'error');
        await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
        await mount(page, phone('helper-text="Include the area code."'));
        await expect(input(page)).toHaveAccessibleDescription('Include the area code.');
    },
    // The element has no flags of its own: `renderFlag` draws them, where React's `showFlags` shows its Flag.
    'show-flags': async ({ page }) => {
        await mount(page, phone());
        await expect(page.locator('ptrn-input-phone [data-flag]')).toHaveCount(0);
        await button(page).click();
        await expect(page.locator('ptrn-input-phone [data-flag]')).toHaveCount(0);

        await mount(page, phone());
        await page.locator('ptrn-input-phone').evaluate((host) => {
            (host as HTMLElement & { renderFlag: (code: string) => Node }).renderFlag = (code) => {
                const flag = document.createElement('i');
                flag.dataset.testFlag = code;
                return flag;
            };
        });
        const flag = page.locator('ptrn-input-phone [role="combobox"] [data-test-flag="GB"]');
        await expect(flag).toHaveCount(1);
        expect(await flag.evaluate((el) => el.parentElement!.getAttribute('aria-hidden'))).toBe('true');
        await button(page).click();
        const optionFlag = optionFor(page, 'Ukraine').locator('[data-test-flag="UA"]');
        await expect(optionFlag).toHaveCount(1);
        expect(await optionFlag.evaluate((el) => el.parentElement!.getAttribute('aria-hidden'))).toBe('true');
    },
    international: async ({ page }) => {
        // Without it: a national number of country-code, no country button and no "+".
        await mount(page, national());
        let log = await recordChanges(page);
        await expect(button(page)).toHaveCount(0);
        await input(page).pressSequentially('+02079460958');
        await expect(input(page)).toHaveValue('020 7946 0958');
        expect((await log()).at(-1)).toEqual({ value: '020 7946 0958', countryCode: 'GB' });

        // With it: a "+" number is formatted for the country of its calling code, which becomes the chosen country.
        await mount(page, phone().replace('country-code="GB"', 'country-code="US"'));
        log = await recordChanges(page);
        await expect(button(page)).toHaveText('+1');
        await input(page).pressSequentially('+442079460958');
        await expect(input(page)).toHaveValue('+44 20 7946 0958');
        expect((await log()).at(-1)).toEqual({ value: '+44 20 7946 0958', countryCode: 'GB' });
        await expect(button(page)).toHaveText('+44');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-input-phone').analyze();
            expect(results.violations).toEqual([]);
        }
        await mount(page, phone());
        await button(page).click();
        await expect(listbox(page)).toBeVisible();
        const results = await new AxeBuilder({ page }).include('ptrn-input-phone').analyze();
        expect(results.violations).toEqual([]);
    },
});
