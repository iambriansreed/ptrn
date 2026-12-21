import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'ListCollection',
    summary:
        'A list of related items, each a heading with the date, meta, description, tags and thumbnail that help someone pick one.',
    anatomy: [
        { part: 'list', description: 'A ul of items, each under a rule, the first too.' },
        { part: 'heading', description: 'The item title at headingLevel, a link when the item has an href.' },
        { part: 'description', description: 'A sentence or two under the heading. Hidden when condensed.' },
        {
            part: 'meta',
            description:
                'A list of short facts named "More information": the date in a time element, then each meta entry, the first with metaIcon before it.',
        },
        {
            part: 'tags',
            description: 'A list of Tags named "Topics", led by a "New" tag when isNew is set. Hidden when condensed.',
        },
        {
            part: 'thumbnail',
            description:
                'An image left of the text at its own proportions, 64px wide on a phone and 80px from tablet up. Hidden when condensed or with calendar dates.',
        },
        {
            part: 'calendar',
            description:
                'With dateStyle calendar, the month on a primary bar over the day in a primary outline, in a time element, where the thumbnail would be.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A native list of items. Each item’s heading is a real heading, so screen reader users can jump between items. Meta and tags are nested lists named "More information" and "Topics", as in USWDS.',
        labels: 'The heading names the item and its link. Dates are time elements with a machine-readable dateTime. Thumbnails take thumbnailAlt, empty by default because they usually decorate. The meta icon is hidden from screen readers.',
        focus: 'Only the heading links take focus, one stop per item.',
    },
    behaviors: [
        {
            id: 'renders-items',
            description: 'Every item renders as a list item with its heading at headingLevel (3 by default).',
        },
        { id: 'links', description: 'An item with an href links its heading; without one the heading is text.' },
        { id: 'dates', description: 'A date renders as a time element with its ISO dateTime, written out in UTC.' },
        {
            id: 'calendar',
            description: 'dateStyle calendar draws the date as a month and day block and drops the thumbnail.',
        },
        { id: 'new-tag', description: 'isNew puts a "New" tag first among the topics.' },
        {
            id: 'meta-icon',
            description: 'metaIcon renders before the first meta entry, hidden from screen readers.',
        },
        { id: 'condensed', description: 'condensed hides descriptions, tags and thumbnails and keeps the meta.' },
        { id: 'passes-attributes', description: 'Other attributes reach the list element, and innerRef receives it.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
