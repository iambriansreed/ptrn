import { TimePickerFieldProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const base = { label: 'Arrival time', name: 'arrival-time', value: '' } satisfies Partial<TimePickerFieldProps>;

/** What the field adds to TimePicker: the helper text, the required mark and the error. */
export const presets: Preset<TimePickerFieldProps>[] = [
    { label: 'Helper text', propState: { ...base, helperText: 'Times are in your local time zone.' } },
    { label: 'Required', propState: { ...base, helperText: 'Times are in your local time zone.', required: true } },
    { label: 'Error', propState: { ...base, errorMessage: 'Enter an arrival time.' } },
];

export const TimePickerFieldExample: ComponentExample<TimePickerFieldProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { ...base, helperText: 'Times are in your local time zone.' },
    presets,
};
