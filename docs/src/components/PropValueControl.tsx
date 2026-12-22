import { ComboBox } from '@ptrn/react/ComboBox';
import { DatePicker } from '@ptrn/react/DatePicker';
import { Input } from '@ptrn/react/Input';
import { InputNumber } from '@ptrn/react/InputNumber';
import { InputPhone } from '@ptrn/react/InputPhone';
import { Password } from '@ptrn/react/Password';
import { Select } from '@ptrn/react/Select';
import { Textarea } from '@ptrn/react/Textarea';
import { TimePicker } from '@ptrn/react/TimePicker';
import { countryCodeData, countryCodes } from '@ptrn/react/utils/countryCodes';
import { TypePropertyDemo } from '@ptrn/react/utils/demo';
import { ReactNode } from 'react';

type ControlProps = {
    id: string;
    name: string;
    'aria-label': string;
    value: any;
    onChange: (next: any) => void;
    readOnly: boolean;
    disabled?: boolean;
    size: 'small';
};

const COUNTRIES = countryCodes.map((code) => ({ value: code, label: `${countryCodeData[code]?.name} (${code})` }));

/** A component's own input for its value, with the props that decide what the input takes. */
function valueInput(component: string, props: ControlProps, state: Record<string, any>): ReactNode | undefined {
    switch (component) {
        case 'DatePicker':
            return <DatePicker {...props} maxDate={state.maxDate} minDate={state.minDate} />;
        case 'Input':
            return <Input {...props} mask={state.mask} maxLength={state.maxLength} type={state.type} />;
        case 'InputMask':
            return <Input {...props} mask={state.mask} />;
        case 'InputNumber':
            return <InputNumber {...props} max={state.max} min={state.min} step={state.step} />;
        case 'InputPhone':
            return (
                <InputPhone
                    {...props}
                    disableFormatting={state.disableFormatting}
                    initialCountryCode={state.initialCountryCode || undefined}
                    international={state.international}
                    // The country decides the format, and is only read when the field mounts.
                    key={state.initialCountryCode}
                />
            );
        case 'OTPInput': {
            const other = state.alphanumeric ? /[^0-9a-z]/gi : /\D/g;
            return (
                <Input
                    {...props}
                    mask={{
                        accept: state.alphanumeric ? /[0-9a-z]/i : /\d/,
                        format: (text) => text.replace(other, '').slice(0, state.length || 6),
                        inputMode: state.alphanumeric ? 'text' : 'numeric',
                    }}
                />
            );
        }
        case 'Pagination':
            return <InputNumber {...props} max={state.numPages} min={1} />;
        case 'Password':
            return <Password {...props} />;
        case 'Textarea':
            return <Textarea {...props} maxLength={state.maxLength} />;
        case 'TimePicker':
            return <TimePicker {...props} />;
        default:
            return undefined;
    }
}

/**
 * The control for a prop that only takes certain values, so the form cannot put something in the demo that the
 * component's own user could not: a phone number's digits, one of a select's options, a country that exists. Returns
 * undefined for a prop that takes anything of its type.
 *
 * @param component - The component's name; a Field component follows the control it wraps.
 * @param state - The demo's props, for the ones that decide what the value can be (`mask`, `max`, `options`).
 */
export function propValueControl(
    component: string,
    prop: TypePropertyDemo,
    props: ControlProps,
    state: Record<string, any>,
): ReactNode | undefined {
    if (prop.name === 'initialCountryCode') return <ComboBox {...props} options={COUNTRIES} />;
    if (prop.name === 'minDate' || prop.name === 'maxDate') return <DatePicker {...props} />;
    if (prop.name !== 'value' && prop.name !== 'defaultValue') return undefined;

    const options: { value?: string; label?: string }[] = Array.isArray(state.options) ? state.options : [];
    if (options.length && options.every((option) => option?.value !== undefined))
        return (
            <Select
                {...props}
                options={options.map(({ value, label }) => ({ id: value!, value: value!, label: label || value! }))}
            />
        );

    return valueInput(component.replace(/Field$/, ''), props, state);
}
