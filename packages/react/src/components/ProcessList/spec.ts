import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'ProcessList',
    summary:
        'A numbered list of the steps of a process, each with a heading and text, joined by a line. It explains a process; it does not track progress.',
    anatomy: [
        { part: 'list', description: 'An ordered list. A line runs down the left from the first circle to the last.' },
        { part: 'counter', description: "The step's number in a circle on the line. Decorative: the list numbers it." },
        { part: 'heading', description: 'The step, at headingLevel, or a paragraph styled as one.' },
        { part: 'content', description: 'Paragraphs, lists or links that explain the step. Optional.' },
    ],
    keyboard: [],
    accessibility: {
        roles: 'An ordered list, so assistive technology announces the count and each position. The drawn numbers are CSS generated content that repeats the list position.',
        labels: 'Each heading names its step. Introduce the list with a heading of its own.',
        focus: 'Never focusable itself; links in the content are in the tab order.',
    },
    behaviors: [
        { id: 'list', description: 'An ordered list with one list item per step, in order.' },
        {
            id: 'headings',
            description: 'Each heading is an h3 by default, at headingLevel, or a p when headingLevel is p.',
        },
        {
            id: 'content',
            description: 'Content renders under its heading; a step without content has only its heading.',
        },
        { id: 'sizes', description: 'size is an attribute; default is the default.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
