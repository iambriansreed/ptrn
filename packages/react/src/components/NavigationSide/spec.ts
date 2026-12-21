import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'NavigationSide',
    summary:
        'A vertical list of the pages in a section, nested up to three levels, with the current page marked and only its branch open.',
    anatomy: [
        {
            part: 'nav',
            role: 'navigation',
            description: 'A nav landmark, labelled "Side navigation" unless aria-label names it.',
        },
        { part: 'list', role: 'list', description: 'One unordered list per level, nested inside its parent item.' },
        { part: 'link', role: 'link', description: 'Each page as a link.' },
        {
            part: 'current',
            role: 'link',
            description: 'The current page: aria-current="page", bold and in the primary color.',
        },
        {
            part: 'branch marker',
            description: 'A bar at the start of the top-level item that is, or holds, the current page.',
        },
    ],
    keyboard: [{ keys: ['Tab'], description: 'Moves through the links of the open levels.' }],
    accessibility: {
        roles: 'A navigation landmark holding nested unordered lists of links. The current page is the link with aria-current="page"; folded levels are not rendered, so they are not in the tab order or the accessibility tree.',
        labels: 'The landmark is named "Side navigation" by default; give each one a distinct aria-label when a page has more than one navigation landmark.',
        focus: 'Links take focus in reading order with a 2px focus outline inside the row.',
        targetSize: 32,
    },
    behaviors: [
        {
            id: 'landmark',
            description: 'Renders a navigation landmark named by aria-label, "Side navigation" by default.',
        },
        { id: 'empty', description: 'No items renders nothing.' },
        { id: 'current-page', description: 'The current item is the only link with aria-current="page".' },
        {
            id: 'open-branch',
            description:
                'Child pages show under the current item and its ancestors; other branches stay folded unless expandAll is set.',
        },
        { id: 'max-depth', description: 'Pages deeper than three levels are not rendered.' },
        {
            id: 'on-navigate',
            description:
                'Following a link calls onNavigate with the item, and preventDefault there stops the navigation.',
        },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
