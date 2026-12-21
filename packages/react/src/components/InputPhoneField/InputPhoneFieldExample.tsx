import { InputPhoneFieldProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const base = {
    autoComplete: 'tel',
    initialCountryCode: 'US',
    label: 'Phone number',
    name: 'phone',
    value: '',
} satisfies Partial<InputPhoneFieldProps>;

/** What the field adds to InputPhone: the helper text, the required mark and the error. */
export const presets: Preset<InputPhoneFieldProps>[] = [
    { label: 'Helper text', propState: { ...base, helperText: 'Include the area code.' } },
    { label: 'Required', propState: { ...base, helperText: 'Include the area code.', required: true } },
    { label: 'Error', propState: { ...base, errorMessage: 'Enter a phone number with its area code.' } },
];

export const InputPhoneFieldExample: ComponentExample<InputPhoneFieldProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { ...base, helperText: 'Include the area code.' },
    presets,
};
