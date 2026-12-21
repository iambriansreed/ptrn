import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as inputPhone } from '-/components/InputPhone/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What InputPhoneField adds to InputPhone, and the behaviors every implementation must pass. The field behaviors are
 * shared by every generated field (`fieldSpec`); the keyboard and focus are InputPhone's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'InputPhoneField',
    summary: 'A phone number input with a country code, a visible label and helper text or an error message.',
    control: inputPhone,
    controlPart: { role: 'textbox', description: 'The InputPhone: a country code button and the phone number input.' },
    naming: 'The label names the phone number input through its for, in place of its default aria-label; the country button keeps its own name.',
});
