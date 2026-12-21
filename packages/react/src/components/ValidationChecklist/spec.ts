import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'ValidationChecklist',
    summary: 'A list of requirements under a field that ticks each one off as the value meets it.',
    anatomy: [
        { part: 'heading', description: 'Text above the list, "Requirements" by default. It names the list.' },
        {
            part: 'list',
            role: 'list',
            description: 'A list with the id "<id>-validation-checklist", which the control lists in aria-describedby.',
        },
        {
            part: 'item',
            role: 'listitem',
            description:
                'An icon (an empty circle, then a check), the requirement, and hidden text ", met" or ", not met". A met item carries data-met.',
        },
        {
            part: 'status',
            role: 'status',
            description: 'A hidden polite live region: "2 of 3 requirements met", once the user pauses.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A native list named by its heading through aria-labelledby. The icons are aria-hidden; each item says met or not met in text, so state is never carried by color or shape alone. A polite live region says "2 of 3 requirements met" once the user pauses typing.',
        labels: 'The control is described by the list. Each requirement is a visible label the user can read before typing.',
        focus: 'Never takes focus. It never marks the control invalid: the form decides that on submit.',
    },
    behaviors: [
        {
            id: 'renders-requirements',
            description: 'Each requirement shows in order under the heading, and the list is named by the heading.',
        },
        {
            id: 'marks-met',
            description:
                'An item whose test passes, by regular expression or function, carries data-met and reads ", met"; the rest read ", not met".',
        },
        {
            id: 'announces-after-pause',
            description:
                'The status is empty on mount and says "N of M requirements met" only after the value changes and the delay passes.',
        },
        { id: 'axe-clean', description: 'Passes axe-core.' },
    ],
};
