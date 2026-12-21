import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'ComboBox',
    summary:
        'A select you can type into: typing narrows the list, and the field holds one of its options or nothing, as the USWDS combo box does.',
    anatomy: [
        {
            part: 'input',
            role: 'combobox',
            description:
                'A text input with aria-autocomplete list and aria-expanded, controlling the list. Shows the chosen option label.',
        },
        {
            part: 'clear button',
            role: 'button',
            description:
                '"Clear the select contents", shown while the field has text. Empties the field and the value.',
        },
        {
            part: 'toggle button',
            role: 'button',
            description: '"Toggle the dropdown list", out of the Tab order. Opens the full list or closes it.',
        },
        {
            part: 'list',
            role: 'listbox',
            description:
                'The options, filtered by the text: those that start with it first, then those that contain it.',
        },
        {
            part: 'option',
            role: 'option',
            description: 'One option, aria-selected when it is the value, with aria-setsize and aria-posinset.',
        },
        {
            part: 'no results',
            role: 'option',
            description: '"No results found", a disabled option shown when nothing matches.',
        },
        { part: 'hidden input', description: 'Submits the value under name with the form.' },
    ],
    keyboard: [
        { keys: ['ArrowDown'], description: 'Opens the list, or moves to the next option.' },
        {
            keys: ['ArrowUp'],
            description: 'Moves to the previous option; from the first, goes back to the text and closes the list.',
        },
        {
            keys: ['Enter'],
            description:
                'Chooses the active option. With none, chooses the option whose label is exactly the text, or puts back the chosen label. Never submits the form.',
        },
        { keys: ['Escape'], description: 'Closes the list and puts back the chosen option label.' },
        { keys: ['Tab'], description: 'Chooses the active option, if any, and leaves the field.' },
    ],
    accessibility: {
        roles: 'The input is a combobox with aria-autocomplete list, aria-expanded and aria-controls naming the listbox; the active option is aria-activedescendant. The number of results is announced politely: "4 results available." or "No results."',
        labels: 'A Field label names the input, or aria-label. The buttons are "Clear the select contents" and "Toggle the dropdown list", as in USWDS.',
        focus: 'Focus stays in the input. Choosing an option closes the list and keeps focus there. Leaving the field closes the list and puts back the chosen label, or empties text that matches no option.',
        targetSize: 44,
    },
    behaviors: [
        { id: 'combobox', description: 'The input is a named, collapsed combobox showing the label of the value.' },
        {
            id: 'filters',
            description:
                'Typing opens the list with the options that start with the text, then those that contain it, case-insensitive.',
        },
        {
            id: 'no-results',
            description: 'Text that matches nothing shows "No results found".',
        },
        {
            id: 'choose',
            description:
                'Clicking an option, or ArrowDown then Enter, calls onChange with its value and the option, shows its label and closes the list.',
        },
        {
            id: 'enter-exact-match',
            description: 'Enter with text that is exactly an option label chooses that option.',
        },
        {
            id: 'resets-on-leave',
            description: 'Escape, or leaving the field, puts back the chosen label and does not change the value.',
        },
        {
            id: 'toggle',
            description: 'The toggle button opens the full list with the chosen option active, and closes it.',
        },
        {
            id: 'clear',
            description: 'The clear button empties the field, calls onChange with undefined and focuses the input.',
        },
        { id: 'form-value', description: 'A hidden input submits the value under name.' },
        { id: 'disabled-readonly', description: 'A disabled or read-only combo box does not open.' },
        { id: 'axe-clean', description: 'Closed and open, the combo box passes axe-core.' },
    ],
};
