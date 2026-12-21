import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'ButtonGroup',
    summary:
        'A list of related buttons: spaced apart and stacking on narrow screens, joined edge to edge when segmented, or docked to the bottom of the viewport.',
    anatomy: [
        { part: 'group', description: 'A list (ul) that lays the buttons out in a row, or a column below 480px.' },
        { part: 'item', description: 'A list item per button.' },
        {
            part: 'button',
            description: 'A Button. Segmented buttons share edges, so only the outer corners are round.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A list with one list item per button, so assistive technology announces how many actions there are. Segmented buttons are plain buttons with no selected state: use SegmentedControl for a choice that stays selected.',
        labels: 'Each button carries its own label. Pass aria-label on the group when the buttons need a shared name.',
        focus: 'Each button is in the tab order, in reading order. A focused segment draws above its neighbors so its whole focus ring shows.',
    },
    behaviors: [
        { id: 'list', description: 'The group is a list with one list item per button, in order.' },
        { id: 'primary-default', description: 'A button with no variant is primary and medium.' },
        { id: 'variants', description: 'variant is an attribute; default is the default.' },
        { id: 'fill', description: 'width fill stretches every button to share the row.' },
        { id: 'docked', description: 'docked marks the group as pinned to the bottom of the viewport.' },
        { id: 'clicks', description: 'Each button fires its own click handler.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
