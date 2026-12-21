import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as inputNumber } from '-/components/InputNumber/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What InputNumberField adds to InputNumber, and the behaviors every implementation must pass. The field behaviors are
 * shared by every generated field (`fieldSpec`); the keyboard and focus are InputNumber's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'InputNumberField',
    summary: 'A number input with a visible label and helper text or an error message.',
    control: inputNumber,
    controlPart: {
        role: 'spinbutton',
        description: 'The InputNumber: a number input between its decrease and increase buttons.',
    },
    naming: 'The label names the number input through its for, in place of the default "Input number" aria-label.',
});
