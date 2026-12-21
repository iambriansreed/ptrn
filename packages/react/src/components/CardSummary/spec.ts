import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'CardSummary',
    summary: 'A tinted box with a heading that sums up the page, for people who read only the box.',
    anatomy: [
        { part: 'card summary', description: 'A tinted, bordered region named by its heading.' },
        { part: 'heading', description: 'The title at headingLevel (2 by default).' },
        { part: 'body', description: 'The children: a sentence, a list, or links. Plain lists and links are styled.' },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A region landmark, so screen reader users can find the summary from the landmarks list.',
        labels: 'The region is named by its heading through aria-labelledby.',
        focus: 'Never focusable itself. Links inside take focus as usual.',
    },
    behaviors: [
        { id: 'region', description: 'Renders a region named by its heading.' },
        { id: 'heading-level', description: 'The heading renders at headingLevel, 2 by default.' },
        { id: 'renders-children', description: 'The children render in the body.' },
        {
            id: 'passes-attributes',
            description: 'Other attributes reach the region, id names it, and innerRef receives it.',
        },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
