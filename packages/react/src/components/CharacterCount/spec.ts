import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'CharacterCount',
    summary:
        'A live count under a text field of how many characters are left, or how many over a soft limit the text is.',
    anatomy: [
        {
            part: 'hint',
            description:
                'Hidden text, "You can enter up to 50 characters", with the id "<id>-character-count-hint" that the control lists in aria-describedby.',
        },
        {
            part: 'message',
            description:
                'The visible count: "50 characters allowed" while empty, "12 characters left", then "3 characters over limit" in bold error text. Hidden from assistive technology, which gets the hint and the status instead.',
        },
        {
            part: 'status',
            role: 'status',
            description: 'A hidden polite live region that repeats the message once the user pauses.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'Text only. The status is aria-live polite and repeats the count once the user pauses typing, so it waits for the screen reader to finish and is not heard on every keystroke.',
        labels: 'The control is described by the hint, so the limit is heard when the field takes focus. The visible message is aria-hidden so it is not read twice.',
        focus: 'Never takes focus.',
    },
    behaviors: [
        {
            id: 'message',
            description:
                'The message reads "N characters allowed" while empty, "N characters left" under the limit and "N characters over limit" past it, with "character" for one.',
        },
        {
            id: 'over-limit',
            description: 'Past the limit the root carries data-over; at or under it, it does not.',
        },
        {
            id: 'hint',
            description: 'The hint says the limit and has the id the control describes itself with.',
        },
        {
            id: 'announces-after-pause',
            description:
                'The status is empty on mount and takes the message only after the value changes and the delay passes.',
        },
        { id: 'axe-clean', description: 'Passes axe-core.' },
    ],
};
