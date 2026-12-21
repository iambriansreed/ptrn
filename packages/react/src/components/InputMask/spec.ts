import { ComponentSpec } from '-/types/meta';

/**
 * The input mask Input draws when it has a `mask`, after the USWDS input mask: the template is the placeholder, the
 * user types only the characters, and the field writes the literals.
 */
export const spec: ComponentSpec = {
    name: 'InputMask',
    summary:
        'Formats a field as it is typed against a template (phone, SSN, ZIP, alphanumeric, card or your own) and shows what is left to type as underscores.',
    anatomy: [
        {
            part: 'shell',
            description: 'Wraps the native input of a masked Input so the mask can sit over it.',
        },
        {
            part: 'mask',
            description:
                'Hidden from assistive technology: the typed text, invisible, then the unfilled template with each slot drawn as "_".',
        },
    ],
    keyboard: [
        {
            keys: ['0-9', 'A-Z'],
            description: 'Type into a slot that takes the character; any other character is ignored.',
        },
        { keys: ['Backspace'], description: 'Deletes as in any field; a deleted literal is not written back.' },
    ],
    accessibility: {
        roles: 'The input stays a native text input. The mask is aria-hidden.',
        labels: 'The mask is not read, so the field names the format in its helper text, as USWDS does: "For example, 123 45 6789". Each preset has that example in INPUT_MASKS.',
        focus: 'Native focus on the input; the mask takes no pointer or focus.',
    },
    behaviors: [
        {
            id: 'formats',
            description:
                'Typing calls onChange with the value fitted to the template, the literals written for the user: 123456789 is "123 45 6789" for ssn.',
        },
        {
            id: 'filters-keys',
            description: 'A key the template does not take, a letter in a digit mask, is ignored.',
        },
        {
            id: 'shows-mask',
            description:
                'The unfilled template shows as underscores after the typed text, hidden from assistive technology, in place of the placeholder.',
        },
        {
            id: 'input-mode',
            description: 'A digits-only mask offers the numeric keyboard and caps the length at the template.',
        },
        {
            id: 'backspace-literal',
            description: 'Deleting only a literal leaves it deleted; it is not formatted back in.',
        },
        { id: 'axe-clean', description: 'A masked field in a Field passes axe-core.' },
    ],
};
