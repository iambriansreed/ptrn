import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'ChipGroup',
    summary: 'A row of chips that wraps onto new lines or scrolls sideways.',
    anatomy: [
        { part: 'group', description: 'The container; wraps by default or scrolls horizontally.' },
        { part: 'chips', role: 'button', description: 'One Chip per item.' },
    ],
    keyboard: [{ keys: ['Tab'], description: 'Moves through the chips in order.' }],
    accessibility: {
        roles: 'A plain container of buttons; each chip keeps its own semantics. With aria-label or aria-labelledby it is a named group.',
        labels: 'Each chip is named by its label. Name the group with aria-label or aria-labelledby when its purpose is not obvious.',
        focus: 'Every enabled chip is in the tab order.',
        targetSize: 44,
    },
    behaviors: [
        { id: 'renders-chips', description: 'Every item renders as a chip with its props.' },
        { id: 'overflow', description: 'overflow scroll is reflected in the attributes; wrap is the default.' },
        { id: 'empty', description: 'Without items the group is empty.' },
        {
            id: 'named-group',
            description: 'aria-label makes the container a group with that name; without it, no group role.',
        },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
