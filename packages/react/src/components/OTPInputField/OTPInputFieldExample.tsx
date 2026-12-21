import { OTPInputFieldProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const base = {
    defaultValue: '',
    label: 'Verification code',
    length: 6,
    name: 'verification-code',
} satisfies Partial<OTPInputFieldProps>;

/** What the field adds to OTPInput: the helper text, the required mark and the error. */
export const presets: Preset<OTPInputFieldProps>[] = [
    { label: 'Helper text', propState: { ...base, helperText: 'Enter the 6-digit code we sent to your phone.' } },
    {
        label: 'Required',
        propState: { ...base, helperText: 'Enter the 6-digit code we sent to your phone.', required: true },
    },
    {
        label: 'Error',
        propState: { ...base, errorMessage: 'That code did not match. Check the message and try again.' },
    },
];

export const OTPInputFieldExample: ComponentExample<OTPInputFieldProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { ...base, helperText: 'Enter the 6-digit code we sent to your phone.' },
    presets,
};
