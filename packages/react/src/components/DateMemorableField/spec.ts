import { ComponentSpec } from '-/types/meta';

/**
 * What DateMemorableField adds to DateMemorable, and the behaviors every implementation must pass. Like RadioGroupField
 * it is a fieldset: three controls share one label, so the label is a legend rather than a label element.
 */
export const spec: ComponentSpec = {
    name: 'DateMemorableField',
    summary: 'A month, day and year entry with a visible label and helper text or an error message, as one fieldset.',
    anatomy: [
        { part: 'fieldset', role: 'group', description: 'A fieldset named by its legend.' },
        {
            part: 'legend',
            description: 'The label, then " (Required)" when required, then labelTrailing, which is aria-hidden.',
        },
        {
            part: 'date',
            role: 'group',
            description: 'The DateMemorable group: a Month combobox and Day and Year text inputs.',
        },
        {
            part: 'helper text',
            description: 'A paragraph that describes the three parts, shown when there is no error.',
        },
        { part: 'error', role: 'alert', description: 'An error alert in place of the helper text.' },
    ],
    keyboard: [{ keys: ['Tab'], description: 'Moves from month to day to year.' }],
    accessibility: {
        roles: 'A fieldset (role group) named by its legend, holding the DateMemorable group of three labelled controls.',
        labels: 'The legend names the fieldset, " (Required)" included; each part keeps its own visible label. helperText describes each of the three parts through aria-describedby. errorMessage replaces it with an alert and marks each part aria-invalid with aria-errormessage pointing at the alert.',
        focus: 'Native focus, in reading order. Nothing moves focus automatically.',
        targetSize: 44,
    },
    behaviors: [
        {
            id: 'legend-names-group',
            description:
                'The fieldset is a group named by the label, holding the three parts; the date group inside it takes the same name, never the "Date" default.',
        },
        { id: 'helper-text', description: 'helperText renders and describes each of the three parts.' },
        {
            id: 'error-message',
            description:
                'errorMessage replaces the helper text with an alert, and each part is aria-invalid with aria-errormessage pointing at it.',
        },
        { id: 'required', description: 'required adds " (Required)" to the label.' },
        {
            id: 'label-trailing',
            description: 'labelTrailing shows after the label and is hidden from assistive technology.',
        },
        { id: 'typing', description: 'Typing in a part calls onChange with all three parts.' },
        { id: 'axe-clean', description: 'Passes axe-core, with helper text and with an error.' },
    ],
};
