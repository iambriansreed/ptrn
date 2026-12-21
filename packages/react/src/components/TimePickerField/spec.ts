import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as timePicker } from '-/components/TimePicker/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What TimePickerField adds to TimePicker, and the behaviors every implementation must pass. The field behaviors are
 * shared by every generated field (`fieldSpec`); the keyboard and focus are TimePicker's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'TimePickerField',
    summary: 'A time input with a visible label and helper text or an error message.',
    control: timePicker,
    controlPart: {
        role: 'group',
        description:
            'The TimePicker group of hour, minute and meridiem segments and the popup toggle. Its hidden input takes the id.',
    },
    naming: 'The label names the TimePicker group through aria-labelledby, in place of the default "Time picker" aria-label; its for points at the hidden input that holds the value.',
    errorReference: 'aria-describedby',
});
