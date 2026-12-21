import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as textarea } from '-/components/Textarea/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What TextareaField adds to Textarea, and the behaviors every implementation must pass. The field behaviors are shared
 * by every generated field (`fieldSpec`); the keyboard and focus are Textarea's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'TextareaField',
    summary: 'A multi-line text input with a visible label and helper text or an error message.',
    control: textarea,
    controlPart: { role: 'textbox', description: 'The Textarea.' },
    naming: 'The label names the textarea through its for.',
});
