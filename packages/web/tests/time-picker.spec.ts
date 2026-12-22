import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/TimePicker/spec';
import { axNode } from './ax-node';
import { mount } from './mount';
import { describeBehaviors } from './spec';

/** The React suite's Subject: named "Time", submitted as "time", at 13:45 unless the attributes give a value. */
const picker = (attributes = '') =>
    `<ptrn-time-picker aria-label="Time" name="time" ${/\bvalue=/.test(attributes) ? '' : 'value="13:45"'} ${attributes}></ptrn-time-picker>`;

/** The Usage example in `packages/react/src/components/TimePicker/TimePickerExample.tsx`: a labelled field. */
const USAGE = `<div style="width: 320px">
    <label for="destination-time">Time</label>
    <ptrn-time-picker id="destination-time" name="time" aria-describedby="destination-time-help"></ptrn-time-picker>
    <p id="destination-time-help">Times are in your local time zone.</p>
</div>`;

const host = (page: Page) => page.locator('ptrn-time-picker').first();
const field = (page: Page) => host(page).locator('[data-ptrn="time-picker"]');
const segment = (page: Page, name: string) => page.getByRole('spinbutton', { name, exact: true });
const toggle = (page: Page) => page.getByRole('combobox');
const popup = (page: Page) => page.getByRole('dialog', { name: 'Select time' });
const listbox = (page: Page, name: string) => page.getByRole('listbox', { name, exact: true });
const option = (page: Page, list: string, name: string) =>
    listbox(page, list).getByRole('option', { name, exact: true });
const segmentsAttribute = (page: Page, attribute: string) =>
    page.getByRole('spinbutton').evaluateAll((nodes, name) => nodes.map((node) => node.getAttribute(name)), attribute);

/** Records each ptrn-change value. */
const record = (page: Page) =>
    page.evaluate(() => {
        (window as unknown as { changes: string[] }).changes = [];
        document.addEventListener('ptrn-change', (event) =>
            (window as unknown as { changes: string[] }).changes.push((event as CustomEvent).detail.value),
        );
    });
const lastChange = (page: Page) => page.evaluate(() => (window as unknown as { changes: string[] }).changes.at(-1));
const submitted = (page: Page) => page.evaluate(() => new FormData(document.querySelector('form')!).get('time'));

const openPopup = async (page: Page) => {
    await toggle(page).click();
    await expect(popup(page)).toBeVisible();
};

test.describe('ptrn-time-picker', () => {
    test('submits its value with the form, and a reset restores the value attribute', async ({ page }) => {
        await mount(page, `<form>${picker()}</form>`);
        expect(await submitted(page)).toBe('13:45');

        await segment(page, 'hours').focus();
        await page.keyboard.press('ArrowUp');
        expect(await submitted(page)).toBe('14:45');

        await page.evaluate(() => document.querySelector('form')!.reset());
        await expect(segment(page, 'hours')).toHaveText('01');
        expect(await submitted(page)).toBe('13:45');
    });

    test('a disabled fieldset disables it', async ({ page }) => {
        await mount(page, `<form><fieldset disabled>${picker()}</fieldset></form>`);
        await expect(field(page)).toHaveAttribute('data-disabled');
        await expect(segment(page, 'hours')).toHaveAttribute('tabindex', '-1');
    });

    test('segment ids come from the picker id, so two pickers never share one', async ({ page }) => {
        await mount(page, `${picker('id="depart"')}${picker('id="arrive"')}`);
        const ids = await page.getByRole('spinbutton').evaluateAll((nodes) => nodes.map((node) => node.id));
        expect(ids).toEqual([
            'depart-hours',
            'depart-minutes',
            'depart-meridiem',
            'arrive-hours',
            'arrive-minutes',
            'arrive-meridiem',
        ]);
    });

    test('the popup opens under the field', async ({ page }) => {
        await mount(page, `<div style="width: 320px">${picker()}</div>`);
        await openPopup(page);
        const fieldBox = (await field(page).boundingBox())!;
        const popupBox = (await popup(page).boundingBox())!;
        expect(popupBox.x).toBeCloseTo(fieldBox.x, 0);
        expect(popupBox.y).toBeCloseTo(fieldBox.y + fieldBox.height + 4, 0);
    });

    // A segment selects its text a moment after a key press. That used to happen even after focus had moved on, and
    // selecting the text sent the next key press back to the segment just left.
    test('a key press goes to the segment with focus, even straight after another segment was typed in', async ({
        page,
    }) => {
        await page.clock.install({ time: new Date('2030-01-01T00:00:00Z') });
        await page.clock.pauseAt(new Date('2030-01-01T00:00:01Z'));
        await mount(page, `<form>${picker('value=""')}</form>`);
        await record(page);

        await segment(page, 'meridiem').focus();
        await page.keyboard.press('p');
        await segment(page, 'hours').focus();
        await page.clock.runFor(50);
        await page.keyboard.press('5');
        await expect.poll(() => lastChange(page)).toBe('17:00');
    });

    test('Tab stays among the listboxes while the popup is open', async ({ page }) => {
        await mount(page, picker());
        await openPopup(page);
        await expect(listbox(page, 'Select hours')).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(listbox(page, 'Select minutes')).toBeFocused();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(listbox(page, 'Select hours')).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(listbox(page, 'Select meridiem')).toBeFocused();
    });
});

describeBehaviors(spec, {
    'shows-value': async ({ page }) => {
        await mount(page, `<form>${picker()}</form>`);
        await expect(segment(page, 'hours')).toHaveText('01');
        await expect(segment(page, 'hours')).toHaveAttribute('aria-valuetext', '01');
        await expect(segment(page, 'hours')).toHaveAttribute('aria-valuemin', '1');
        await expect(segment(page, 'hours')).toHaveAttribute('aria-valuemax', '12');
        await expect(segment(page, 'minutes')).toHaveText('45');
        await expect(segment(page, 'minutes')).toHaveAttribute('aria-valuemin', '0');
        await expect(segment(page, 'minutes')).toHaveAttribute('aria-valuemax', '59');
        await expect(segment(page, 'meridiem')).toHaveText('PM');
        await expect(segment(page, 'meridiem')).toHaveAttribute('aria-valuetext', 'PM');
        expect(await submitted(page)).toBe('13:45');
        await expect(field(page)).toHaveAttribute('data-value', '13:45');

        // An empty value used to show 12:00 AM, which reads as a time that was chosen.
        for (const value of ['', 'later']) {
            await host(page).evaluate((el, next) => el.setAttribute('value', next), value);
            for (const name of ['hours', 'minutes', 'meridiem']) {
                await expect(segment(page, name), `${name} of "${value}"`).toHaveText('--');
                await expect(segment(page, name), `${name} of "${value}"`).toHaveAttribute('aria-valuetext', 'Empty');
            }
        }
        await host(page).evaluate((el) => el.setAttribute('value', ''));
        expect(await submitted(page)).toBeNull();
        await expect(field(page)).not.toHaveAttribute('data-value');
        // Nothing is chosen in the popup either.
        await openPopup(page);
        await expect(popup(page).locator('[aria-selected="true"]')).toHaveCount(0);
    },
    labelled: async ({ page }) => {
        await mount(page, '<ptrn-time-picker name="time" value="13:45"></ptrn-time-picker>');
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({ role: 'group', name: 'Time picker' });

        await host(page).evaluate((el) => el.setAttribute('aria-label', 'Arrival'));
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({ role: 'group', name: 'Arrival' });
        await expect(page.getByRole('group', { name: 'Arrival' })).toBeVisible();
        expect(await segmentsAttribute(page, 'aria-label')).toEqual(['hours', 'minutes', 'meridiem']);
        await expect(toggle(page)).toHaveAccessibleName('Open time picker');

        // A label for the element names the group, as the Field label names the React one. The "Time picker" default
        // used to win over it, so every time field on a form was called "Time picker".
        await mount(
            page,
            '<label for="arrival">Arrival time</label><ptrn-time-picker id="arrival" name="time" value="13:45"></ptrn-time-picker>',
        );
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({ role: 'group', name: 'Arrival time' });
        await page.getByText('Arrival time').click();
        await expect(segment(page, 'hours')).toBeFocused();

        // A wrapping label names it too, and an aria-label still wins over the label.
        await mount(page, '<label>Departure time <ptrn-time-picker name="time"></ptrn-time-picker></label>');
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({ role: 'group', name: 'Departure time' });
        await host(page).evaluate((el) => el.setAttribute('aria-label', 'Leaving'));
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({ role: 'group', name: 'Leaving' });
    },
    described: async ({ page }) => {
        await mount(
            page,
            `<label for="depart">Departure</label>
            <ptrn-time-picker id="depart" name="time" value="13:45" aria-describedby="depart-description"></ptrn-time-picker>
            <p id="depart-description">Boarding closes ten minutes before.</p>`,
        );
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({
            role: 'group',
            description: 'Boarding closes ten minutes before.',
        });

        // The error message takes the place of the description when there is no aria-describedby.
        await mount(
            page,
            `<label for="depart">Departure</label>
            <ptrn-time-picker id="depart" name="time" value="13:45" invalid aria-errormessage="depart-field-error"></ptrn-time-picker>
            <p id="depart-field-error">Choose a time.</p>`,
        );
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({ role: 'group', description: 'Choose a time.' });
    },
    'inserted-text': async ({ page }) => {
        await mount(page, `<form>${picker('value=""')}</form>`);
        await record(page);

        // insertText sends text with no key presses, as dictation and some on-screen keyboards do.
        await segment(page, 'hours').focus();
        await page.keyboard.insertText('10:30 PM');
        expect(await lastChange(page)).toBe('22:30');
        await expect(segment(page, 'meridiem')).toHaveText('PM');
        expect(await submitted(page)).toBe('22:30');

        // A lone digit is typed into the segment, as a key press would be.
        await segment(page, 'minutes').focus();
        await page.keyboard.insertText('7');
        expect(await lastChange(page)).toBe('22:07');
        await segment(page, 'meridiem').focus();
        await page.keyboard.insertText('a');
        expect(await lastChange(page)).toBe('10:07');

        await segment(page, 'hours').evaluate((element) => {
            const clipboardData = new DataTransfer();
            clipboardData.setData('text/plain', '9:15');
            element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));
        });
        expect(await lastChange(page)).toBe('09:15');
        await expect(segment(page, 'hours')).toHaveText('09');
    },
    typing: async ({ page }) => {
        await mount(page, `<form>${picker('value=""')}</form>`);
        await record(page);
        await expect(segment(page, 'hours')).toHaveText('--');

        await segment(page, 'hours').focus();
        // A 3 can only be three o'clock, so the hours are complete and focus moves on.
        await page.keyboard.press('3');
        expect(await lastChange(page)).toBe('03:00');
        await expect(segment(page, 'hours')).toHaveText('03');
        await expect(segment(page, 'minutes')).toHaveText('00');
        await expect(segment(page, 'meridiem')).toHaveText('AM');
        await expect(segment(page, 'minutes')).toBeFocused();
        await page.keyboard.type('45');
        expect(await lastChange(page)).toBe('03:45');
        await expect(segment(page, 'meridiem')).toBeFocused();
        await page.keyboard.press('p');
        expect(await lastChange(page)).toBe('15:45');
        await expect(segment(page, 'meridiem')).toHaveText('PM');
        expect(await submitted(page)).toBe('15:45');

        // A 1 may begin 10, 11 or 12, so the hours wait for a second digit.
        await segment(page, 'hours').focus();
        await page.keyboard.press('1');
        expect(await lastChange(page)).toBe('13:45');
        await expect(segment(page, 'hours')).toBeFocused();
        await page.keyboard.press('2');
        expect(await lastChange(page)).toBe('12:45');
        await expect(segment(page, 'minutes')).toBeFocused();

        await segment(page, 'hours').focus();
        await page.keyboard.press('Backspace');
        expect(await lastChange(page)).toBe('');
        expect(await submitted(page)).toBeNull();
        await page.keyboard.press('Enter');
        await expect(segment(page, 'hours')).not.toBeFocused();
    },
    'arrow-keys': async ({ page }) => {
        await mount(page, picker('value="12:59"'));
        await record(page);

        await segment(page, 'hours').focus();
        await page.keyboard.press('ArrowUp');
        expect(await lastChange(page)).toBe('13:59');
        await expect(segment(page, 'hours')).toHaveText('01');
        await page.keyboard.press('ArrowDown');
        expect(await lastChange(page)).toBe('12:59');

        await page.keyboard.press('ArrowRight');
        await expect(segment(page, 'minutes')).toBeFocused();
        await page.keyboard.press('ArrowUp');
        expect(await lastChange(page)).toBe('12:00');
        await expect(segment(page, 'minutes')).toHaveText('00');

        await page.keyboard.press('ArrowRight');
        await expect(segment(page, 'meridiem')).toBeFocused();
        await page.keyboard.press('ArrowUp');
        expect(await lastChange(page)).toBe('00:00');
        await expect(segment(page, 'meridiem')).toHaveText('AM');

        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowLeft');
        await expect(segment(page, 'hours')).toBeFocused();

        // From an empty value, ArrowUp starts the segment at its first value and ArrowDown at its last, as in React.
        for (const [name, key, value, text] of [
            ['hours', 'ArrowUp', '01:00', '01'],
            ['hours', 'ArrowDown', '00:00', '12'],
            ['minutes', 'ArrowUp', '00:00', '00'],
            ['minutes', 'ArrowDown', '00:59', '59'],
            ['meridiem', 'ArrowUp', '00:00', 'AM'],
            ['meridiem', 'ArrowDown', '12:00', 'PM'],
        ]) {
            await mount(page, picker('value=""'));
            await record(page);
            await expect(segment(page, name)).toHaveText('--');
            await segment(page, name).focus();
            await page.keyboard.press(key);
            expect(await lastChange(page), name).toBe(value);
            await expect(segment(page, name)).toHaveText(text);
        }
    },
    'toggle-popup': async ({ page }) => {
        await mount(page, picker());
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle(page)).toHaveAttribute('aria-haspopup', 'dialog');
        await expect(toggle(page)).not.toHaveAttribute('aria-controls');
        await expect(popup(page)).toHaveCount(0);
        await expect(field(page)).not.toHaveAttribute('data-open');

        await openPopup(page);
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
        const dialogId = await popup(page).getAttribute('id');
        await expect(toggle(page)).toHaveAttribute('aria-controls', dialogId!);
        await expect(toggle(page)).toHaveAccessibleName('Close time picker');
        await expect(popup(page)).toHaveAttribute('aria-modal', 'true');
        await expect(field(page)).toHaveAttribute('data-open');
        await expect(listbox(page, 'Select hours')).toBeFocused();
        await expect(listbox(page, 'Select hours').getByRole('option')).toHaveCount(12);
        await expect(listbox(page, 'Select minutes').getByRole('option')).toHaveCount(12);
        await expect(listbox(page, 'Select meridiem').getByRole('option')).toHaveCount(2);
        await expect(option(page, 'Select hours', '01')).toHaveAttribute('aria-selected', 'true');
        await expect(option(page, 'Select hours', '02')).toHaveAttribute('aria-selected', 'false');
        await expect(option(page, 'Select minutes', '45')).toHaveAttribute('aria-selected', 'true');
        await expect(option(page, 'Select meridiem', 'PM')).toHaveAttribute('aria-selected', 'true');

        await toggle(page).click();
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(popup(page)).toHaveCount(0);
        await expect(toggle(page)).not.toHaveAttribute('aria-controls');
    },
    'pick-time': async ({ page }) => {
        await mount(page, `<form>${picker()}</form>`);
        await record(page);

        await openPopup(page);
        await option(page, 'Select hours', '03').click();
        expect(await lastChange(page)).toBe('15:45');
        await expect(listbox(page, 'Select minutes')).toBeFocused();

        await option(page, 'Select minutes', '30').click();
        expect(await lastChange(page)).toBe('15:30');
        await expect(listbox(page, 'Select meridiem')).toBeFocused();

        await option(page, 'Select meridiem', 'AM').click();
        expect(await lastChange(page)).toBe('03:30');
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle(page)).toBeFocused();
        expect(await submitted(page)).toBe('03:30');
        await expect(segment(page, 'hours')).toHaveText('03');
        await expect(segment(page, 'minutes')).toHaveText('30');
        await expect(segment(page, 'meridiem')).toHaveText('AM');
    },
    'listbox-keyboard': async ({ page }) => {
        await mount(page, picker());
        await record(page);

        for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
        await expect(toggle(page)).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
        const hours = listbox(page, 'Select hours');
        await expect(hours).toBeFocused();
        const optionId = (list: string, name: string) => option(page, list, name).getAttribute('id');
        await expect(hours).toHaveAttribute('aria-activedescendant', (await optionId('Select hours', '01'))!);

        await page.keyboard.press('ArrowDown');
        await expect(hours).toHaveAttribute('aria-activedescendant', (await optionId('Select hours', '02'))!);
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('ArrowUp');
        await expect(hours).toHaveAttribute('aria-activedescendant', (await optionId('Select hours', '12'))!);
        await page.keyboard.press('Enter');
        expect(await lastChange(page)).toBe('12:45');
        await expect(listbox(page, 'Select minutes')).toBeFocused();

        await page.keyboard.press('ArrowDown');
        await expect(listbox(page, 'Select minutes')).toHaveAttribute(
            'aria-activedescendant',
            (await optionId('Select minutes', '50'))!,
        );
        await page.keyboard.press('Space');
        expect(await lastChange(page)).toBe('12:50');
        await expect(listbox(page, 'Select meridiem')).toBeFocused();

        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        expect(await lastChange(page)).toBe('00:50');
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle(page)).toBeFocused();

        await page.keyboard.press('Space');
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
    },
    'escape-closes': async ({ page }) => {
        await mount(page, picker());

        await toggle(page).focus();
        await page.keyboard.press('Enter');
        await expect(popup(page)).toBeVisible();
        await expect(listbox(page, 'Select hours')).toBeFocused();

        await page.keyboard.press('Escape');
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(popup(page)).toHaveCount(0);
        await expect(toggle(page)).toBeFocused();
    },
    'outside-click-closes': async ({ page }) => {
        await mount(page, `${picker()}<p style="margin-top: 400px">Outside</p>`);

        await openPopup(page);
        await page.getByText('Outside').click();
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(popup(page)).toHaveCount(0);
    },
    states: async ({ page }) => {
        await mount(page, picker('disabled'));
        await expect(field(page)).toHaveAttribute('data-disabled');
        expect(await segmentsAttribute(page, 'aria-disabled')).toEqual(['true', 'true', 'true']);
        expect(await segmentsAttribute(page, 'contenteditable')).toEqual(['false', 'false', 'false']);
        expect(await segmentsAttribute(page, 'tabindex')).toEqual(['-1', '-1', '-1']);
        await expect(toggle(page)).toHaveAttribute('aria-disabled', 'true');
        await expect(toggle(page)).toHaveAttribute('tabindex', '-1');
        await toggle(page).click({ force: true });
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');

        await mount(page, picker('readonly'));
        await expect(field(page)).toHaveAttribute('data-readonly');
        await expect(field(page)).not.toHaveAttribute('data-disabled');
        expect(await segmentsAttribute(page, 'aria-readonly')).toEqual(['true', 'true', 'true']);
        expect(await segmentsAttribute(page, 'contenteditable')).toEqual(['false', 'false', 'false']);
        expect(await segmentsAttribute(page, 'tabindex')).toEqual(['-1', '-1', '-1']);
        await expect(toggle(page)).toHaveAttribute('aria-disabled', 'true');
        await toggle(page).click({ force: true });
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');

        await mount(page, picker('invalid size="small"'));
        await expect(field(page)).toHaveAttribute('data-invalid');
        await expect(field(page)).toHaveAttribute('data-size', 'small');
        await expect(field(page)).not.toHaveAttribute('data-readonly');
        await expect(segment(page, 'hours')).toHaveAttribute('contenteditable', 'true');
        await expect(segment(page, 'hours')).toHaveAttribute('tabindex', '0');
        await expect(toggle(page)).not.toHaveAttribute('aria-disabled');
    },
    'invalid-segments': async ({ page }) => {
        await mount(page, picker());
        expect(await segmentsAttribute(page, 'aria-invalid')).toEqual([null, null, null]);

        await mount(page, `${picker('invalid aria-errormessage="time-error"')}<p id="time-error">Choose a time.</p>`);
        await expect(field(page)).toHaveAttribute('data-invalid');
        expect(await axNode(page, 'ptrn-time-picker')).toMatchObject({ description: 'Choose a time.' });
        expect(await segmentsAttribute(page, 'aria-invalid')).toEqual(['true', 'true', 'true']);
        const results = await new AxeBuilder({ page }).include('ptrn-time-picker').analyze();
        expect(results.violations).toEqual([]);

        // Disabled or read-only, an invalid field still says so.
        await mount(page, picker('invalid readonly'));
        expect(await segmentsAttribute(page, 'aria-invalid')).toEqual(['true', 'true', 'true']);

        await host(page).evaluate((el) => el.removeAttribute('invalid'));
        await expect(segment(page, 'hours')).not.toHaveAttribute('aria-invalid');
        expect(await segmentsAttribute(page, 'aria-invalid')).toEqual([null, null, null]);
    },
    'axe-clean': async ({ page }) => {
        // The open popup, the field on its own and the Usage example in a labelled field.
        await mount(page, picker());
        await openPopup(page);
        let results = await new AxeBuilder({ page }).include('ptrn-time-picker').analyze();
        expect(results.violations).toEqual([]);

        for (const html of [picker(), USAGE]) {
            await mount(page, html);
            results = await new AxeBuilder({ page }).include('ptrn-time-picker').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
