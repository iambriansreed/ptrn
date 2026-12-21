import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'DateMemorable',
    summary:
        'A date the user already knows, such as a birthday, entered as a month select, a day field and a year field.',
    anatomy: [
        {
            part: 'group',
            role: 'group',
            description:
                'Holds the three parts; named by the DateMemorableField legend or aria-label ("Date" by default).',
        },
        {
            part: 'month',
            role: 'combobox',
            description: 'A Select labelled "Month" with "01 - January" to "12 - December"; its value is "01" to "12".',
        },
        {
            part: 'day',
            description: 'A text input labelled "Day", two digits at most, that brings up the number keypad.',
        },
        {
            part: 'year',
            description: 'A text input labelled "Year", four digits at most, that brings up the number keypad.',
        },
    ],
    keyboard: [{ keys: ['Tab'], description: 'Moves from month to day to year.' }],
    accessibility: {
        roles: 'A group around three labelled controls. invalid, aria-describedby and aria-errormessage reach all three, so the hint and the error are heard on each.',
        labels: 'Each part has a visible label, "Month", "Day" and "Year". The group takes its name from the Field legend, or from aria-label without one.',
        focus: 'Native focus, in reading order. Nothing moves focus automatically.',
        targetSize: 44,
    },
    behaviors: [
        {
            id: 'renders-parts',
            description:
                'A group named by its label holds a Month combobox and Day and Year text inputs with the value.',
        },
        {
            id: 'typing',
            description: 'Typing in day or year calls onChange with all three parts, keeping digits only.',
        },
        { id: 'choose-month', description: 'Choosing a month calls onChange with its two-digit number.' },
        {
            id: 'to-date',
            description: 'dateMemorableToDate gives the Date for a complete, real day and undefined otherwise.',
        },
        { id: 'axe-clean', description: 'Passes axe-core, in a DateMemorableField too.' },
    ],
};
