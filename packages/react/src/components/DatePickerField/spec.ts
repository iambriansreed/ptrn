import { spec as datePicker } from '-/components/DatePicker/spec';
import { fieldSpec } from '-/components/Field/fieldSpec';
import { ComponentSpec } from '-/types/meta';

/**
 * What DatePickerField adds to DatePicker, and the behaviors every implementation must pass. The field behaviors are
 * shared by every generated field (`fieldSpec`); the keyboard and focus are DatePicker's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'DatePickerField',
    summary: 'A date input and calendar with a visible label and helper text or an error message.',
    control: datePicker,
    controlPart: {
        role: 'textbox',
        description: 'The DatePicker: a date input, and a button that opens the calendar.',
    },
    naming: 'The label names the date input through its for, in place of the default "Enter or choose date" aria-label.',
});
