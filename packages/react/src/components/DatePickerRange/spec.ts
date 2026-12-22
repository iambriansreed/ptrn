import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'DatePickerRange',
    summary: 'Two linked date pickers for a start and an end date, where each limits the other.',
    anatomy: [
        {
            part: 'group',
            role: 'group',
            description: 'Holds both dates; named by a surrounding Fieldset label or aria-label ("Date range").',
        },
        {
            part: 'start date',
            description: 'A DatePicker in a Field labelled "Start date" with "mm/dd/yyyy" as helper text.',
        },
        {
            part: 'end date',
            description:
                'A DatePicker in a Field labelled "End date". A typed end date before the start shows an error under it.',
        },
    ],
    keyboard: [{ keys: ['Tab'], description: 'Moves from the start date to its calendar button to the end date.' }],
    accessibility: {
        roles: 'A group around two DatePickers, each a labelled text input with a calendar button.',
        labels: 'Each date has a visible label and its helper text as its description. An end date before the start sets aria-invalid and points aria-errormessage at the error.',
        focus: 'As DatePicker: the calendar takes focus when opened and gives it back when closed.',
        targetSize: 44,
    },
    behaviors: [
        {
            id: 'renders-both',
            description:
                'A group named by its label holds a "Start date" and an "End date" text input with the values.',
        },
        { id: 'typing', description: 'Typing in either date calls onChange with both dates.' },
        {
            id: 'start-limits-end',
            description:
                'The end calendar marks days before the start as unavailable, and the start calendar marks days after the end; both highlight the days between.',
        },
        {
            id: 'end-before-start',
            description: 'An end date before the start marks the end invalid with an error message under it.',
        },
        {
            id: 'label-and-error',
            description:
                'label draws a legend that names the group; errorMessage shows once under both dates and marks both invalid, linked to the message.',
        },
        { id: 'axe-clean', description: 'Passes axe-core.' },
    ],
};
