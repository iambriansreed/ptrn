import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'InputPhone',
    summary:
        'A phone number field: a digits-only input that formats the number for its country as it is typed. With international, a country button showing the calling code and flag sits in front of it, and the input also takes a whole "+" number.',
    anatomy: [
        {
            part: 'container',
            description:
                'Wraps an Input owned by input-phone; the Input container carries the size and the disabled, read-only and invalid states.',
        },
        {
            part: 'country button',
            role: 'combobox',
            description:
                'Only with international: a tertiary button in the leading slot, named "Country code, <country> +<calling code>", showing "+" and the calling code of the current country, its flag, and an arrow. Opens the list.',
        },
        {
            part: 'input',
            description:
                'A native text input, named by the Field label inside a Field and otherwise "Phone number input" unless aria-label says otherwise, with autocomplete tel-national unless autoComplete says otherwise, inputmode tel and the Input clear button while there is a value. An InputMask with a format function: only digits can be typed, and the value shown is formatted for the country unless disableFormatting.',
        },
        {
            part: 'list',
            role: 'listbox',
            description:
                'Only with international: every supported country, labelled "Select country code", floating under the field and as wide as it; present only while open, scrolling past scrollLimit rows.',
        },
        {
            part: 'option',
            role: 'option',
            description:
                'A country name with its flag leading and its "(+code)" trailing; the current country carries aria-selected.',
        },
    ],
    keyboard: [
        {
            keys: ['Tab'],
            description: 'Moves from the country button to the input; the clear button takes no Tab stop.',
        },
        {
            keys: ['Enter', 'Space', 'ArrowDown'],
            description: 'On the closed country button, open the list with the first country active.',
        },
        { keys: ['ArrowDown', 'ArrowUp'], description: 'Move the active country, wrapping at the ends.' },
        { keys: ['Enter', 'Space'], description: 'On the open list, choose the active country and close.' },
        { keys: ['Escape'], description: 'Closes the list.' },
        { keys: ['0-9'], description: 'In the input, type a digit; any other character is ignored.' },
    ],
    accessibility: {
        roles: 'The country button is a combobox with aria-haspopup listbox and aria-expanded. aria-owns names the list, which exists only while open, when aria-controls also names it and aria-activedescendant names the active option. The list is a listbox of options with aria-selected. The input is a native text field: invalid sets aria-invalid, and aria-describedby and aria-errormessage pass through to it. Choosing a country is announced through a polite live region: "Selected country code France".',
        labels: 'Inside a Field whose controlId is its id, the Field label names the input; an aria-label passed to it still wins. Without a Field, aria-label names the input and defaults to "Phone number input". The country button is "select country code" and the list "Select country code"; the calling code and the flag are hidden from assistive technology, and each option is named by its country and calling code.',
        focus: 'Native focus on the country button, then the input. Focus stays on the button while the list is open; the active option is virtual, through aria-activedescendant. Choosing a country closes the list and moves focus to the input. Disabled and read-only fields disable the button, so the list does not open.',
        targetSize: 44,
    },
    behaviors: [
        { id: 'renders-input', description: 'The value, name and required reach a text input.' },
        {
            id: 'autocomplete',
            description:
                "The input fills from the browser's saved phone number: autocomplete is tel-national unless autoComplete says otherwise.",
        },
        {
            id: 'country-button',
            description:
                'A collapsed combobox named "Country code, United Kingdom +44" (the chosen country and its calling code) shows the calling code of initialCountryCode.',
        },
        {
            id: 'opens-on-click',
            description:
                'Clicking the country button opens a listbox of every supported country in order of name, with the current one selected, active and scrolled into view. Only the rows in view (and a few each side) are in the page, each with aria-setsize and aria-posinset for its place in the whole list.',
        },
        {
            id: 'choose-country',
            description:
                'Clicking a country updates the calling code, announces it, closes the list and focuses the input; the next change reports the new country code.',
        },
        {
            id: 'keyboard',
            description:
                'Enter, Space or ArrowDown opens the list on the current country, the arrows move the active country and wrap, letters jump to the next country whose name starts with them, Enter chooses it and Escape closes.',
        },
        { id: 'outside-click-closes', description: 'A click outside the field and the list closes it.' },
        {
            id: 'formats-as-typed',
            description:
                'Typing digits calls onChange with the number formatted for the country and the country code; disableFormatting passes the digits through.',
        },
        { id: 'digits-only', description: 'Keys other than digits are ignored by the input.' },
        {
            id: 'phone-keypad',
            description: 'The input, not its container, carries inputmode tel, so touch devices offer a phone keypad.',
        },
        {
            id: 'shortcuts',
            description:
                'The digit filter lets Ctrl and Cmd shortcuts through, so a number can be pasted, copied, cut and selected.',
        },
        {
            id: 'clear-button',
            description:
                'While there is a value, a click on the clear button calls onChange with an empty value and the country code and focuses the input. It is not in the Tab order, so Tab goes from the input to the next field.',
        },
        {
            id: 'states',
            description:
                'disabled and readOnly disable the input and the country button; invalid and size reach the input and its container.',
        },
        {
            id: 'labelled',
            description:
                'The Field label names the input inside a Field, else aria-label, "Phone number input" by default; aria-describedby and aria-errormessage reach it.',
        },
        {
            id: 'render-flag',
            description:
                "A decorative flag, hidden from assistive technology, shows in the country button and beside each option: the country's Flag by default, what a renderFlag function returns, or none when renderFlag is false.",
        },
        {
            id: 'international',
            description:
                'Without international the field takes a national number of initialCountryCode, digits only, with no country button or flags. With it the country button and its list appear, the input also takes "+", and a "+" number is formatted for the country of its calling code, which becomes the chosen country and is reported to onChange.',
        },
        { id: 'axe-clean', description: 'The field, in a Field and with its list open, passes axe-core.' },
    ],
};
