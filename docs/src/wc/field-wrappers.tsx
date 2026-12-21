import { ComponentType } from 'react';
import { dateMemorableWc } from 'src/wc/date-memorable';
import { datePickerWc } from 'src/wc/date-picker';
import { escapeAttr, escapeHtml } from 'src/wc/field-demo';
import { fieldWrapperDemo, SCRIPT, wrapperDescription } from 'src/wc/field-wrapper';
import { inputWc } from 'src/wc/input';
import { inputNumberWc } from 'src/wc/input-number';
import { inputPhoneWc } from 'src/wc/input-phone';
import { otpInputWc } from 'src/wc/otp-input';
import { passwordWc } from 'src/wc/password';
import { selectWc } from 'src/wc/select';
import { textareaWc } from 'src/wc/textarea';
import { timePickerWc } from 'src/wc/time-picker';
import { WebComponentDemo } from 'src/wc/types';

/**
 * The React field wrappers on the Web Component tab. None has an element: the `@ptrn/web` form control renders its own
 * field from `label`, `helper-text` and `error-message`.
 */

export const inputFieldWc = fieldWrapperDemo(inputWc, {
    description: wrapperDescription('InputField', 'ptrn-input'),
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-input label="Email" helper-text="We send the receipt to this address." name="email" type="email" autocomplete="email" required></ptrn-input>
</form>`,
});

export const passwordFieldWc = fieldWrapperDemo(passwordWc, {
    description: wrapperDescription('PasswordField', 'ptrn-password'),
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-password label="Password" helper-text="Use at least 12 characters." name="password" autocomplete="new-password" required></ptrn-password>
</form>`,
});

export const textareaFieldWc = fieldWrapperDemo(textareaWc, {
    description: wrapperDescription('TextareaField', 'ptrn-textarea'),
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-textarea label="Message" helper-text="Include as much detail as you can." name="message" required></ptrn-textarea>
</form>`,
});

export const selectFieldWc = fieldWrapperDemo(selectWc, {
    description: wrapperDescription('SelectField', 'ptrn-select'),
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-select label="Contact method" helper-text="We only use it about this request." name="contact-method" placeholder="Select a method">
        <ptrn-select-item value="email" label="Email"></ptrn-select-item>
        <ptrn-select-item value="phone" label="Phone"></ptrn-select-item>
        <ptrn-select-item value="mail" label="Mail"></ptrn-select-item>
    </ptrn-select>
</form>`,
});

export const inputNumberFieldWc = fieldWrapperDemo(inputNumberWc, {
    description: wrapperDescription('InputNumberField', 'ptrn-input-number'),
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-input-number label="Team size" helper-text="Count everyone who needs access." name="team-size" value="1"></ptrn-input-number>
</form>`,
});

export const inputPhoneFieldWc = fieldWrapperDemo(inputPhoneWc, {
    description: wrapperDescription('InputPhoneField', 'ptrn-input-phone'),
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-input-phone label="Phone number" helper-text="Include the area code." country-code="US" name="phone"></ptrn-input-phone>
</form>`,
});

export const otpInputFieldWc = fieldWrapperDemo(otpInputWc, {
    description: wrapperDescription('OTPInputField', 'ptrn-otp-input'),
    usage: `${SCRIPT}

<form>
    <ptrn-otp-input label="Verification code" helper-text="We sent it to your phone." name="verification-code" length="6"></ptrn-otp-input>
</form>`,
});

export const datePickerFieldWc = fieldWrapperDemo(datePickerWc, {
    description: wrapperDescription('DatePickerField', 'ptrn-date-picker'),
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-date-picker label="Start date" helper-text="Type the date as mm/dd/yyyy, or pick it from the calendar." name="start-date"></ptrn-date-picker>
</form>`,
});

export const dateMemorableFieldWc = fieldWrapperDemo(dateMemorableWc, {
    description:
        'DateMemorableField has no element of its own: it is `ptrn-date-memorable` with a `label`, and the element renders the fieldset, its legend and the helper text or error message itself.',
    usage: `${SCRIPT}

<form>
    <ptrn-date-memorable label="Date of birth" helper-text="For example: January 19 2000" name="birthday"></ptrn-date-memorable>
</form>`,
});

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

const TIME_HELP_ID = 'time-field-help';

/**
 * `ptrn-time-picker` does not render a field, so TimePickerField is a native `<label>` and a description the element
 * points at with `aria-describedby`, the pattern its own usage shows.
 */
function TimePickerFieldWc(props: Record<string, unknown>) {
    const { label, helperText, errorMessage, labelTrailing, ...rest } = props;
    void labelTrailing;
    const id = typeof props.id === 'string' ? props.id : 'time-field';
    const description = text(errorMessage) ?? text(helperText);
    const Control = timePickerWc.Wrapper as ComponentType<Record<string, unknown>>;
    return (
        <div style={{ display: 'grid', gap: 'var(--usa-spacing-1)' }}>
            <label htmlFor={id}>{text(label)}</label>
            <Control
                {...rest}
                aria-describedby={description ? TIME_HELP_ID : undefined}
                id={id}
                invalid={!!text(errorMessage) || rest.invalid}
            />
            {description && (
                <small data-error={text(errorMessage) ? '' : undefined} id={TIME_HELP_ID}>
                    {description}
                </small>
            )}
        </div>
    );
}

async function timePickerFieldToHtml(props: Record<string, unknown>) {
    const description = text(props.errorMessage) ?? text(props.helperText);
    const control = await timePickerWc.toHtml({ ...props, invalid: !!text(props.errorMessage) || props.invalid });
    const withId = control.replace(
        '<ptrn-time-picker',
        `<ptrn-time-picker id="arrival-time"${description ? ` aria-describedby="${TIME_HELP_ID}"` : ''}`,
    );
    return [
        `<label for="arrival-time">${escapeHtml(text(props.label) ?? '')}</label>`,
        withId,
        description ? `<p id="${escapeAttr(TIME_HELP_ID)}">${escapeHtml(description)}</p>` : '',
    ]
        .filter(Boolean)
        .join('\n');
}

export const timePickerFieldWc: WebComponentDemo = {
    tag: timePickerWc.tag,
    usage: timePickerWc.usage,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. TimePickerField has no element of its own, and `ptrn-time-picker` does not render a label yet: name it with a `<label for>` and point `aria-describedby` at the helper text, as shown.',
    Wrapper: TimePickerFieldWc,
    toHtml: timePickerFieldToHtml,
};
