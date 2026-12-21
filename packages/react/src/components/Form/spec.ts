import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'Form',
    summary:
        'The layout of a form after USWDS usa-form: one 320px column (480px large), even spacing, an optional legend and required-field note.',
    anatomy: [
        { part: 'form', role: 'form', description: 'A native form; its attributes and onSubmit pass through.' },
        {
            part: 'legend',
            role: 'group',
            description: 'With legend, a fieldset named by a large legend holds the note and the fields.',
        },
        {
            part: 'required note',
            description: 'With requiredNote, a line before the fields on how required fields are marked.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A native form; with legend, a fieldset whose legend names the group of fields.',
        labels: 'Each field brings its own label (Field or a *Field component). The legend names the group.',
        focus: 'Native: the form adds nothing to the Tab order.',
    },
    behaviors: [
        { id: 'renders-form', description: 'Renders a form with its children; onSubmit and attributes pass through.' },
        { id: 'large', description: 'large marks the form for the 480px width.' },
        { id: 'legend', description: 'legend groups the fields in a fieldset named by it.' },
        {
            id: 'required-note',
            description: `requiredNote true shows the default note; a string replaces it; none without it.`,
        },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
