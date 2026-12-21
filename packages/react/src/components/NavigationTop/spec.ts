import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'NavigationTop',
    summary:
        'The site header: the site name and logo, the primary navigation with dropdowns or megamenus, and optional secondary links and search. It folds into a Menu button when it is narrower than 48rem.',
    anatomy: [
        {
            part: 'header',
            role: 'banner',
            description: 'The header element, so it is the banner landmark at page level.',
        },
        { part: 'site name', role: 'link', description: 'The logo and the site title, one link home.' },
        {
            part: 'menu button',
            role: 'button',
            description: 'Shown below 48rem. Opens and closes the navigation, secondary links and search.',
        },
        { part: 'navigation', role: 'navigation', description: 'The primary items, named by label.' },
        { part: 'item', role: 'link', description: 'A primary item without items is a link.' },
        {
            part: 'dropdown button',
            role: 'button',
            description: 'A primary item with items is a button that opens its dropdown or megamenu panel.',
        },
        {
            part: 'dropdown',
            description: 'The links of one item. A megamenu panel spans the header and sets them in columns.',
        },
        { part: 'secondary links', description: 'Utility links, such as Contact and Sign in.' },
        { part: 'search', role: 'search', description: 'A search field and button; only with onSearch.' },
    ],
    keyboard: [
        {
            keys: ['Tab'],
            description: 'Moves through the site name, items, open dropdown links, secondary links and search.',
        },
        { keys: ['Enter', 'Space'], description: 'On a dropdown button or the menu button, open or close it.' },
        {
            keys: ['Escape'],
            description: 'Closes the open dropdown and returns focus to its button; with none open, closes the menu.',
        },
    ],
    accessibility: {
        roles: 'Dropdown buttons and the menu button have aria-expanded and aria-controls; a closed dropdown is hidden. The current page link has aria-current="page"; its section is marked visually.',
        labels: 'The navigation is named by label (default "Primary"). The menu button is named by menuLabel. The search landmark, field and button are named by searchLabel. The logo is decorative beside the site name.',
        focus: 'Opening a dropdown does not move focus. Focus leaving the header, a click outside it, or Escape closes the dropdown.',
        targetSize: 44,
    },
    behaviors: [
        { id: 'renders', description: 'The site name links home and each item renders in the named navigation.' },
        {
            id: 'dropdown',
            description:
                'An item with items is a button whose aria-expanded and panel follow clicks; opening one closes the other.',
        },
        { id: 'escape', description: 'Escape closes the open dropdown and focuses its button.' },
        { id: 'outside-click', description: 'A pointer down outside the header closes the open dropdown.' },
        { id: 'current', description: 'A current link gets aria-current="page".' },
        { id: 'menu-button', description: 'The menu button flips aria-expanded and marks the header open.' },
        {
            id: 'crowded',
            description:
                "When the basic bar's site name, items, secondary links and search do not fit on one row, the navigation moves to a row of its own (data-crowded) instead of wrapping an item; with room it stays on one row.",
        },
        {
            id: 'search',
            description:
                'With onSearch, sending the search form calls it with the query and then clears the field; without, there is no form.',
        },
        { id: 'secondary', description: 'secondaryItems render as links outside the primary navigation.' },
        { id: 'variant', description: 'variant and megamenu are reflected as attributes.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
