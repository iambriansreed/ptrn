import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as oTPInput } from '-/components/OTPInput/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What OTPInputField adds to OTPInput, and the behaviors every implementation must pass. The field behaviors are shared
 * by every generated field (`fieldSpec`); the keyboard and focus are OTPInput's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'OTPInputField',
    summary: 'A one-time code input with a visible label and helper text or an error message.',
    control: oTPInput,
    controlPart: {
        role: 'textbox',
        description:
            'The first cell of the OTPInput. It takes the id, the description and the error; the label names the group and every cell.',
    },
    naming: 'The label names the OTPInput group, and each cell through aria-labelledby as the label and its digit ("Verification code digit 1").',
});
