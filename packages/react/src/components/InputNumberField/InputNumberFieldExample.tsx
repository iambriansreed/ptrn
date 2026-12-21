import { InputNumberFieldProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const base = { label: 'Team size', name: 'team-size', value: 1 } satisfies Partial<InputNumberFieldProps>;

/** What the field adds to InputNumber: the helper text, the required mark and the error. */
export const presets: Preset<InputNumberFieldProps>[] = [
    { label: 'Helper text', propState: { ...base, helperText: 'Count everyone who needs access.' } },
    { label: 'Required', propState: { ...base, helperText: 'Count everyone who needs access.', required: true } },
    { label: 'Error', propState: { ...base, errorMessage: 'Enter a team size of at least 1.' } },
];

export const InputNumberFieldExample: ComponentExample<InputNumberFieldProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { ...base, helperText: 'Count everyone who needs access.' },
    presets,
};
