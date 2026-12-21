import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as password } from '-/components/Password/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What PasswordField adds to Password, and the behaviors every implementation must pass. The field behaviors are shared
 * by every generated field (`fieldSpec`); the keyboard and focus are Password's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'PasswordField',
    summary: 'A password input with a show button, a visible label and helper text or an error message.',
    control: password,
    controlPart: { description: 'The Password input, with its show and hide button.' },
    naming: 'The label names the password input through its for.',
});
