import { BadgeItem, ChipProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<ChipProps>[] = [
    {
        label: 'Basic',
        propState: {
            label: 'Chip 1',
            leadingIcon: undefined,
            trailingIcon: undefined,
            trailingBadge: undefined,
        },
    },
    {
        label: 'Leading icon',
        propState: {
            label: 'Chip 1',
            leadingIcon: 'Add',
            trailingIcon: undefined,
            trailingBadge: undefined,
        },
    },
    {
        label: 'Trailing icon',
        propState: {
            label: 'Chip 1',
            leadingIcon: undefined,
            trailingIcon: 'Add',
            trailingBadge: undefined,
        },
    },
    {
        label: 'Both icons',
        propState: {
            label: 'Chip 1',
            leadingIcon: 'Add',
            trailingIcon: 'Add',
            trailingBadge: undefined,
        },
    },
    {
        label: 'Invalid icons',
        propState: {
            label: 'Chip 1',
            leadingIcon: 'Bumblebee',
            trailingIcon: 'Rabbit',
            trailingBadge: undefined,
        },
    },
    {
        label: 'Trailing badge',
        propState: {
            label: 'Chip 1',
            leadingIcon: 'Add',
            trailingIcon: undefined,
            trailingBadge: { count: 2, size: 'x-small' as BadgeItem['size'] },
        },
    },
    {
        label: 'Trailing badge icon',
        propState: {
            label: 'Chip 1',
            trailingIcon: 'Cloud',
            trailingBadge: { count: 2, size: 'x-small' as BadgeItem['size'] },
        },
    },
    {
        label: 'Assist chip',
        propState: {
            label: 'Assist chip',
            leadingIcon: 'Cloud',
            trailingIcon: undefined,
            trailingBadge: undefined,
        },
        designPattern:
            'An action element that helps the customer start and perform an action. An alternative to buttons.',
    },
    {
        label: 'Filter chip',
        propState: {
            label: 'Filter chip',
            leadingIcon: 'Cloud',
            trailingIcon: 'ExpandMore',
            trailingBadge: undefined,
        },
        designPattern: 'Short descriptive words that filter content or show an active filter setting.',
    },
    {
        label: 'Input chip',
        propState: {
            label: 'Input chip',
            leadingIcon: 'Cloud',
            trailingIcon: 'Close',
            trailingBadge: undefined,
        },
        designPattern:
            'Short keywords or pieces of information a customer enters in a field that takes more than one entry.',
    },
    {
        label: 'Suggest chip',
        propState: {
            label: 'Suggest chip',
            leadingIcon: undefined,
            trailingIcon: undefined,
            trailingBadge: undefined,
        },
        designPattern: 'Dynamically generated options that are suggested to the customer as responses or prompts.',
    },
];

export const ChipExample: ComponentExample<ChipProps> = {
    render: ({ props, Component }) => <Component {...props} />,
    presets,
};
