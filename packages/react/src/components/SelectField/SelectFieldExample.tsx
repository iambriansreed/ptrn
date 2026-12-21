import { SelectFieldProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const base = {
    label: 'Contact method',
    name: 'contact-method',
    options: [
        { label: 'Email', value: 'email' },
        { label: 'Phone', value: 'phone' },
        { label: 'Mail', value: 'mail' },
    ],
    value: '',
} satisfies Partial<SelectFieldProps>;

/** What the field adds to Select: the helper text, the required mark and the error. */
export const presets: Preset<SelectFieldProps>[] = [
    { label: 'Helper text', propState: { ...base, helperText: 'You can change this later.' } },
    { label: 'Required', propState: { ...base, helperText: 'You can change this later.', required: true } },
    { label: 'Error', propState: { ...base, errorMessage: 'Choose how we should contact you.' } },
];

export const SelectFieldExample: ComponentExample<SelectFieldProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { ...base, helperText: 'You can change this later.' },
    presets,
};
