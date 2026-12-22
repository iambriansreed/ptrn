import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'NavigationInPage',
    summary:
        'An "On this page" list of a long page\'s sections that stays in view while scrolling and marks the section being read.',
    anatomy: [
        { part: 'nav', role: 'navigation', description: 'A nav landmark named by its title.' },
        {
            part: 'title',
            role: 'heading',
            description: '"On this page" by default, at the level headingLevel sets (titleLevel still works).',
        },
        { part: 'list', role: 'list', description: 'A link per h2 section; h3 sections nest in a list under theirs.' },
        { part: 'current', role: 'link', description: 'The section in view, marked aria-current="location".' },
    ],
    keyboard: [
        { keys: ['Tab'], description: 'Moves through the section links.' },
        {
            keys: ['Enter'],
            description: 'Scrolls to the section and moves focus to its heading, so the next Tab continues there.',
        },
    ],
    accessibility: {
        roles: 'A navigation landmark labelled by its title heading, holding a list of links with nested lists for subsections. The section in view carries aria-current="location".',
        labels: 'The title, "On this page" by default, names the landmark. Each link reads its heading\'s text.',
        focus: 'A click scrolls and leaves focus on the link; a keyboard press moves focus to the heading (given tabindex="-1" if it is not focusable).',
        targetSize: 24,
        motion: 'Following a link scrolls smoothly, and the marker eases between sections; under prefers-reduced-motion the page jumps and the marker changes at once.',
    },
    behaviors: [
        {
            id: 'landmark',
            description: 'Renders a navigation landmark named by its title heading, "On this page" by default.',
        },
        {
            id: 'reads-headings',
            description:
                'Without items, lists the h2 and h3 headings under contentSelector, skipping its own, and gives headings without an id one made from their text.',
        },
        {
            id: 'heading-level',
            description:
                'headingLevel sets the title\'s level as a number (3); the older titleLevel ("h4") still works.',
        },
        { id: 'nests-subsections', description: 'An h3 section is listed in a nested list under the h2 before it.' },
        { id: 'empty', description: 'With no sections it renders nothing.' },
        {
            id: 'tracks-scroll',
            description:
                'On scroll, the last section whose heading has passed the top (plus scrollOffset) is marked aria-current="location".',
        },
        {
            id: 'click-scrolls',
            description:
                'Following a link scrolls its heading into view, marks it current and puts its fragment in the address.',
        },
        {
            id: 'keeps-route',
            description:
                'A hash route (an address whose hash starts with #/) is left alone when a link is followed, and updateHash false leaves any address alone.',
        },
        { id: 'keyboard-focus', description: 'Following a link with the keyboard moves focus to the heading.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
