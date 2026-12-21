import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as input } from '-/components/Input/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What InputField adds to Input, and the behaviors every implementation must pass. The field behaviors are shared by
 * every generated field (`fieldSpec`); the keyboard and focus are Input's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'InputField',
    summary: 'A text input with a visible label and helper text or an error message.',
    control: input,
    controlPart: { role: 'textbox', description: 'The Input.' },
    naming: 'The label names the input through its for.',
});
