import { fieldSpec } from '-/components/Field/fieldSpec';
import { spec as select } from '-/components/Select/spec';
import { ComponentSpec } from '-/types/meta';

/**
 * What SelectField adds to Select, and the behaviors every implementation must pass. The field behaviors are shared by
 * every generated field (`fieldSpec`); the keyboard and focus are Select's own.
 */
export const spec: ComponentSpec = fieldSpec({
    name: 'SelectField',
    summary: 'A select with a visible label and helper text or an error message.',
    control: select,
    controlPart: { role: 'combobox', description: 'The Select button, which opens its listbox of options.' },
    naming: 'The label names the combobox through aria-labelledby, followed by its value or placeholder ("Country Select one").',
});
