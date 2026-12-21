import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'List',
    summary: 'A bulleted, numbered or unstyled list on the type scale, whose bullets can be icons.',
    anatomy: [
        { part: 'list', description: 'A ul, or an ol when ordered.' },
        { part: 'item', description: 'An li holding the label and, optionally, a description under it.' },
        {
            part: 'icon',
            description:
                'With an icon on the list or any item, an icon replaces the bullet on every item, colored by iconColor.',
        },
        { part: 'icon label', description: 'Screen-reader text before the label, from iconLabel.' },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A native list, so screen readers announce the count and position. The unstyled and icon variants drop list-style; the list keeps its role because the element is still a ul or ol.',
        labels: 'Icons are hidden from assistive technology. When an icon carries meaning (a check against a cross), set iconLabel on the item so the meaning is read before the label.',
        focus: 'Never focusable itself. Links inside items take focus as usual.',
    },
    behaviors: [
        { id: 'renders-items', description: 'Every item renders as an li, in order.' },
        { id: 'ordered', description: 'ordered renders an ol; otherwise a ul.' },
        {
            id: 'variant',
            description: 'variant and size are reflected as attributes; default and medium are the defaults.',
        },
        {
            id: 'icons',
            description:
                "A list icon renders in every item; an item's own icon and iconColor win over the list's. No icon, no icon slot.",
        },
        { id: 'icon-label', description: 'iconLabel is read before the label, and the icon is aria-hidden.' },
        { id: 'description', description: 'A description renders under the label, and the label becomes a title.' },
        { id: 'passes-attributes', description: 'Other attributes reach the list element, and innerRef receives it.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
