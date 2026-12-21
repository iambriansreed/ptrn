import { DatePickerFieldProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const base = { label: 'Start date', name: 'start-date', value: '' } satisfies Partial<DatePickerFieldProps>;

/** What the field adds to DatePicker: the helper text, the required mark and the error. */
export const presets: Preset<DatePickerFieldProps>[] = [
    {
        label: 'Helper text',
        propState: { ...base, helperText: 'Type the date as mm/dd/yyyy, or pick it from the calendar.' },
    },
    {
        label: 'Required',
        propState: {
            ...base,
            helperText: 'Type the date as mm/dd/yyyy, or pick it from the calendar.',
            required: true,
        },
    },
    { label: 'Error', propState: { ...base, errorMessage: 'Enter the start date as mm/dd/yyyy.' } },
];

export const DatePickerFieldExample: ComponentExample<DatePickerFieldProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { ...base, helperText: 'Type the date as mm/dd/yyyy, or pick it from the calendar.' },
    presets,
};
