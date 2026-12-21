import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/OTPInput/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** An OTP input named "code", plus `attributes`. */
const otp = (attributes = '') => `<ptrn-otp-input name="code" ${attributes}></ptrn-otp-input>`;

/** Mirrors the presets in `packages/react/src/components/OTPInput/OTPInputExample.tsx`, and the field case. */
const PRESETS = {
    Default: otp('length="6"'),
    '4 characters': otp('length="4"'),
    '6 characters': otp('length="6" value="1234"'),
    Secure: otp('length="4" value="12" secure'),
    Field: `<div style="width: 320px">${otp('label="Verification code" helper-text="The six digits we sent you." required')}</div>`,
    Error: `<div style="width: 320px">${otp('label="Verification code" error-message="That code is wrong."')}</div>`,
};

const cells = (page: Page) => page.locator('ptrn-otp-input [data-digit]');
const cell = (page: Page, position: number) => page.getByRole('textbox', { name: `OTP input digit ${position}` });
const cellAt = (page: Page, position: number) => cells(page).nth(position - 1);
const values = (page: Page) =>
    cells(page).evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value));
const group = (page: Page) => page.locator('ptrn-otp-input [data-ptrn="otp-input"]');

/** Collects `detail.value` of every `ptrn-change`. */
async function recordChanges(page: Page) {
    await page.evaluate(() => {
        const seen: string[] = [];
        (window as unknown as { seen: string[] }).seen = seen;
        document.addEventListener('ptrn-change', (event) => seen.push((event as CustomEvent).detail.value));
    });
    return () => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
}

/** Pastes `text` into the focused cell, as the clipboard would. */
const paste = (page: Page, text: string) =>
    page.evaluate((data) => {
        let target = document.activeElement;
        while (target?.shadowRoot?.activeElement) target = target.shadowRoot.activeElement;
        const clipboardData = new DataTransfer();
        clipboardData.setData('text', data);
        target!.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
    }, text);

test.describe('ptrn-otp-input', () => {
    test('submits the code with a form; required blocks it until every cell is filled; reset restores', async ({
        page,
    }) => {
        await mount(page, `<form>${otp('length="4" value="12" required')}<button type="reset">Reset</button></form>`);
        const entries = () => page.evaluate(() => [...new FormData(document.querySelector('form')!).entries()]);
        const valid = () => page.evaluate(() => document.querySelector('form')!.checkValidity());
        expect(await entries()).toEqual([['code', '12']]);
        expect(await valid()).toBe(false);

        await cellAt(page, 3).click();
        await page.keyboard.type('34');
        expect(await entries()).toEqual([['code', '1234']]);
        expect(await valid()).toBe(true);
        await expect(page.locator('ptrn-otp-input')).toHaveJSProperty('value', '1234');

        await page.getByRole('button', { name: 'Reset' }).click();
        expect(await values(page)).toEqual(['1', '2', '', '']);
    });

    test('a label names the cells and the helper text describes the first one', async ({ page }) => {
        await mount(page, PRESETS.Field);
        // The label names them through aria-labelledby, so its " (Required)" is read too, as on a native input.
        await expect(page.getByRole('group', { name: 'Verification code (Required)', exact: true })).toBeVisible();
        await expect(cellAt(page, 1)).toHaveAccessibleName('Verification code (Required) digit 1');
        await expect(cellAt(page, 1)).toHaveAccessibleDescription('The six digits we sent you.');
        await expect(cellAt(page, 2)).not.toHaveAttribute('aria-describedby');
    });
});

describeBehaviors(spec, {
    'renders-cells': async ({ page }) => {
        await mount(page, otp('value="12" length="4"'));
        await expect(page.getByRole('group', { name: 'OTP input', exact: true })).toBeVisible();
        await expect(page.getByRole('textbox')).toHaveCount(4);
        for (let position = 1; position <= 4; position++) {
            const input = cellAt(page, position);
            await expect(input).toHaveAccessibleName(`OTP input digit ${position}`);
            await expect(input).toHaveAttribute('autocomplete', position === 1 ? 'one-time-code' : 'off');
        }
        expect(await values(page)).toEqual(['1', '2', '', '']);

        // Inside a field the label names the group and every cell, in place of the "OTP input" default; each cell lists
        // the label and then itself, "digit N".
        await mount(page, otp('length="4" label="Verification code"'));
        await expect(group(page)).toHaveAccessibleName('Verification code');
        await expect(group(page)).toHaveAttribute('aria-labelledby', 'label');
        await expect(group(page)).not.toHaveAttribute('aria-label');
        for (let position = 1; position <= 4; position++) {
            await expect(cellAt(page, position)).toHaveAccessibleName(`Verification code digit ${position}`);
            await expect(cellAt(page, position)).toHaveAttribute('aria-label', `digit ${position}`);
        }
        await expect(cellAt(page, 1)).toHaveAttribute('aria-labelledby', 'label control');
        await expect(cellAt(page, 3)).toHaveAttribute('aria-labelledby', 'label digit-3');

        // An aria-label still wins over the label.
        await mount(page, otp('length="4" label="Verification code" aria-label="Code"'));
        await expect(group(page)).toHaveAccessibleName('Code');
        await expect(cellAt(page, 2)).toHaveAccessibleName('Code digit 2');
        await expect(cellAt(page, 2)).not.toHaveAttribute('aria-labelledby');
        await expect(cellAt(page, 2)).not.toHaveAttribute('id');
    },
    'field-attributes': async ({ page }) => {
        await mount(page, otp('invalid error-message="That code is wrong." label="Code" aria-label="OTP input"'));
        const first = cellAt(page, 1);
        await expect(first).toHaveAttribute('id', 'control');
        await expect(first).toHaveAttribute('name', 'code');
        await expect(first).toHaveAttribute('aria-errormessage', 'error');
        await expect(first).toHaveAttribute('aria-invalid', 'true');
        await expect(cellAt(page, 2)).toHaveAttribute('name', 'code-1');
        await expect(cellAt(page, 2)).not.toHaveAttribute('aria-errormessage');
        await expect(cellAt(page, 2)).not.toHaveAttribute('aria-invalid');
        await expect(cellAt(page, 6)).toHaveAttribute('name', 'code-5');

        await mount(page, otp('helper-text="The six digits we sent you."'));
        await expect(cellAt(page, 1)).toHaveAccessibleDescription('The six digits we sent you.');
        await expect(cellAt(page, 2)).not.toHaveAttribute('aria-describedby');
    },
    'typing-advances': async ({ page }) => {
        await mount(page, otp());
        await cell(page, 1).click();
        await page.keyboard.type('12');
        expect(await values(page)).toEqual(['1', '2', '', '', '', '']);
        await expect(cell(page, 3)).toBeFocused();
    },
    'onchange-when-complete': async ({ page }) => {
        await mount(page, otp('length="4"'));
        const log = await recordChanges(page);
        await cell(page, 1).click();
        await page.keyboard.type('123');
        expect(await log()).toEqual([]);
        await page.keyboard.type('4');
        expect(await log()).toEqual(['1234']);
        await expect(cell(page, 4)).toBeFocused();
    },
    'numeric-only': async ({ page }) => {
        await mount(page, otp());
        await expect(cell(page, 1)).toHaveAttribute('inputmode', 'numeric');
        await cell(page, 1).click();
        await page.keyboard.type('a');
        await expect(cell(page, 1)).toHaveValue('');
        await expect(cell(page, 1)).toBeFocused();
        await page.keyboard.type('7');
        await expect(cell(page, 1)).toHaveValue('7');
        await expect(cell(page, 2)).toBeFocused();

        await page.locator('ptrn-otp-input').evaluate((el) => el.setAttribute('alphanumeric', ''));
        await expect(cell(page, 2)).toHaveAttribute('inputmode', 'text');
        await page.keyboard.type('b');
        await expect(cell(page, 2)).toHaveValue('b');
    },
    'numeric-shifted-keys': async ({ page }) => {
        await mount(page, otp('length="3"'));
        const log = await recordChanges(page);
        await cell(page, 1).click();
        await page.keyboard.press('Shift+KeyA');
        await expect(cell(page, 1)).toHaveValue('');
        await expect(cell(page, 1)).toBeFocused();

        // Some layouts, the French one among them, type the digits with Shift.
        await page.keyboard.down('Shift');
        await page.keyboard.press('1');
        await page.keyboard.up('Shift');
        await expect(cell(page, 1)).toHaveValue('1');
        await expect(cell(page, 2)).toBeFocused();

        // A virtual keyboard or an IME inserts text with no readable key; the cell checks what it receives as well.
        await page.keyboard.insertText('b');
        await expect(cell(page, 2)).toHaveValue('');
        await expect(cell(page, 2)).toBeFocused();
        await page.keyboard.type('2');
        await page.keyboard.press('Shift+KeyZ');
        expect(await values(page)).toEqual(['1', '2', '']);
        expect(await log()).toEqual([]);

        await page.locator('ptrn-otp-input').evaluate((el) => el.setAttribute('alphanumeric', ''));
        await page.keyboard.press('Shift+KeyZ');
        expect(await values(page)).toEqual(['1', '2', 'Z']);
        expect(await log()).toEqual(['12Z']);
    },
    backspace: async ({ page }) => {
        await mount(page, otp('value="123" length="4"'));
        await cell(page, 3).click();
        await page.keyboard.press('Backspace');
        expect(await values(page)).toEqual(['1', '2', '', '']);
        await expect(cell(page, 3)).toBeFocused();
        await page.keyboard.press('Backspace');
        expect(await values(page)).toEqual(['1', '', '', '']);
        await expect(cell(page, 2)).toBeFocused();
    },
    'arrow-keys': async ({ page }) => {
        await mount(page, otp('value="12" length="4"'));
        await cell(page, 3).click();
        await page.keyboard.press('ArrowRight');
        await expect(cell(page, 3)).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(cell(page, 2)).toBeFocused();
        await page.keyboard.press('ArrowUp');
        await expect(cell(page, 1)).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(cell(page, 2)).toBeFocused();
    },
    'one-time-code': async ({ page }) => {
        await mount(page, otp());
        const log = await recordChanges(page);
        await expect(cell(page, 1)).toHaveAttribute('autocomplete', 'one-time-code');
        await cell(page, 1).fill('482 913');
        expect(await values(page)).toEqual(['4', '8', '2', '9', '1', '3']);
        expect(await log()).toEqual(['482913']);

        await cell(page, 2).fill('85');
        expect(await values(page)).toEqual(['4', '5', '2', '9', '1', '3']);
        await expect(cell(page, 3)).toBeFocused();
    },
    'controlled-value': async ({ page }) => {
        await mount(page, otp());
        await cell(page, 1).click();
        await page.keyboard.type('12');
        expect(await values(page)).toEqual(['1', '2', '', '', '', '']);

        await page
            .locator('ptrn-otp-input')
            .evaluate((el) => ((el as HTMLElement & { value: string }).value = '123456'));
        expect(await values(page)).toEqual(['1', '2', '3', '4', '5', '6']);
        await page.locator('ptrn-otp-input').evaluate((el) => ((el as HTMLElement & { value: string }).value = ''));
        expect(await values(page)).toEqual(['', '', '', '', '', '']);
    },
    paste: async ({ page }) => {
        await mount(page, otp());
        const log = await recordChanges(page);
        await cell(page, 1).click();
        await paste(page, '1234');
        expect(await values(page)).toEqual(['1', '2', '3', '4', '', '']);
        await expect(cell(page, 5)).toBeFocused();
        expect(await log()).toEqual([]);

        await paste(page, '56789');
        expect(await values(page)).toEqual(['1', '2', '3', '4', '5', '6']);
        await expect(cell(page, 6)).toBeFocused();
        expect(await log()).toEqual(['123456']);
    },
    'paste-filters': async ({ page }) => {
        await mount(page, otp());
        await cell(page, 1).click();
        await paste(page, '12a-3 4');
        expect(await values(page)).toEqual(['1', '2', '3', '4', '', '']);

        await mount(page, otp('alphanumeric'));
        await cell(page, 1).click();
        await paste(page, 'ab-12 c');
        expect(await values(page)).toEqual(['a', 'b', '1', '2', 'c', '']);
    },
    'focus-order': async ({ page }) => {
        await mount(page, `${otp('value="12" length="4"')}<button>After</button>`);
        expect(
            await cells(page).evaluateAll((inputs) => inputs.map((input) => (input as HTMLElement).tabIndex)),
        ).toEqual([0, 0, 0, -1]);
        await expect(cellAt(page, 3)).not.toHaveAttribute('data-not-selectable');
        await expect(cellAt(page, 4)).toHaveAttribute('data-not-selectable', '');

        await page.keyboard.press('Tab');
        await expect(cell(page, 1)).toBeFocused();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(cell(page, 3)).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'After' })).toBeFocused();

        await cell(page, 4).click();
        await expect(cell(page, 3)).toBeFocused();
    },
    secure: async ({ page }) => {
        await mount(page, otp('value="12" length="4" secure'));
        await expect(group(page)).toHaveAttribute('data-secure', '');
        for (let position = 1; position <= 4; position++) {
            await expect(cellAt(page, position)).toHaveAttribute('type', 'password');
        }
        const dots = page.locator('ptrn-otp-input [data-dot]');
        await expect(dots).toHaveCount(4);
        expect(await dots.evaluateAll((all) => all.map((dot) => !!dot.querySelector('[data-dot-fill]')))).toEqual([
            true,
            true,
            false,
            false,
        ]);
        // Each dot sits over the middle of its box.
        const middles = (boxes: ({ x: number; width: number } | null)[]) =>
            boxes.map((box) => Math.round(box!.x + box!.width / 2));
        const cellBoxes = await Promise.all([1, 2].map((position) => cellAt(page, position).boundingBox()));
        const fillBoxes = await page
            .locator('ptrn-otp-input [data-dot-fill]')
            .evaluateAll((all) =>
                all.map((fill) => fill.getBoundingClientRect().toJSON() as { x: number; width: number }),
            );
        expect(middles(fillBoxes)).toEqual(middles(cellBoxes));
    },
    states: async ({ page }) => {
        await mount(page, otp('disabled'));
        await expect(group(page)).toHaveAttribute('data-size', 'medium');
        await expect(group(page)).toHaveAttribute('data-disabled', '');
        for (const input of await cells(page).all()) await expect(input).toBeDisabled();

        await mount(page, otp('readonly size="small"'));
        await expect(group(page)).toHaveAttribute('data-size', 'small');
        await expect(group(page)).toHaveAttribute('data-readonly', '');
        await expect(group(page)).not.toHaveAttribute('data-disabled');
        for (const input of await cells(page).all()) await expect(input).toHaveAttribute('readonly', '');

        await mount(page, otp('invalid required'));
        await expect(group(page)).toHaveAttribute('data-invalid', '');
        await expect(group(page)).not.toHaveAttribute('data-readonly');
        for (const input of await cells(page).all()) await expect(input).toHaveAttribute('required', '');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-otp-input').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
