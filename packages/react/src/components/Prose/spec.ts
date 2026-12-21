import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'Prose',
    summary: 'A wrapper that gives plain HTML the USWDS type scale, spacing and reading measure.',
    anatomy: [
        {
            part: 'prose',
            description:
                'A div, article or section with data-prose. Its direct children (headings, paragraphs, lists, quotes, rules, tables) take the prose styles from @ptrn/styles/prose.css.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'No role of its own: the HTML inside keeps its own semantics. Use as="article" for a standalone piece.',
        labels: 'None; the headings inside label the content.',
        focus: 'Never focusable itself. Links inside take focus and show the theme focus ring.',
    },
    behaviors: [
        { id: 'renders-children', description: 'The children render inside a data-prose element.' },
        { id: 'as', description: 'as picks the element; div is the default.' },
        { id: 'passes-attributes', description: 'Other attributes reach the element, and innerRef receives it.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
