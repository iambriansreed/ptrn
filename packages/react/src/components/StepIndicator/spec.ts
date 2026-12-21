import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'StepIndicator',
    summary:
        'Shows where the user is in a multi-step process: a segment per step and a heading that reads "Step 2 of 5" and names the current step.',
    anatomy: [
        {
            part: 'segments',
            description:
                'An ordered list, a segment per step: filled dark for completed steps, in the primary color for the current one, gray for the rest.',
        },
        {
            part: 'label',
            description:
                'A step\'s name under its segment, from 640px up. Completed and pending steps carry visually hidden "completed" and "not completed".',
        },
        { part: 'counter', description: 'With counters, a numbered circle on each segment (40px, or 24px small).' },
        {
            part: 'heading',
            description:
                'A heading at headingLevel: the current step number in a circle, "of M", and the current step\'s name.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'The segments are an ordered list, the current one marked aria-current="step". Without labels the list is aria-hidden and the heading carries the whole message.',
        labels: 'The heading reads "Step 3 of 5 Supporting documents". Each label says whether its step is completed or not completed in visually hidden text.',
        focus: 'Never focusable. Move focus to the heading when the step changes, so the new step is announced.',
    },
    behaviors: [
        { id: 'segments', description: 'One list item per step, in order, those before currentStep complete.' },
        {
            id: 'current',
            description:
                'The current step is marked current and aria-current="step"; currentStep is clamped to 1 through the step count.',
        },
        {
            id: 'status-text',
            description: 'Completed labels end in visually hidden "completed" and later ones in "not completed".',
        },
        {
            id: 'heading',
            description:
                'The heading at headingLevel (2 by default) reads "Step N of M" and the current step\'s name, or the heading prop.',
        },
        {
            id: 'no-labels',
            description: 'Without labels the segments carry no text and are hidden from assistive technology.',
        },
        {
            id: 'counters',
            description: 'counters default or small, and centered, are attributes; counters need labels.',
        },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
