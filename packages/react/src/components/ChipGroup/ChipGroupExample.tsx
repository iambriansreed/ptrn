import { SvgChevronRight } from '@ptrn/icons/ChevronRight';
import { SvgClose } from '@ptrn/icons/Close';
import { SvgCloud } from '@ptrn/icons/Cloud';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { SvgHearing } from '@ptrn/icons/Hearing';
import { SvgLightbulb } from '@ptrn/icons/Lightbulb';
import { SvgLocalCafe } from '@ptrn/icons/LocalCafe';
import { SvgStarOutline } from '@ptrn/icons/StarOutline';

// import { Chip } from '-/components/Chip';
import { ChipGroupProps } from '-/components/ChipGroup';
import { ComponentExampleFn, Preset } from '-/utils/demo';

export const presets: Preset<ChipGroupProps>[] = [
    {
        label: 'Scroll',
        propState: {
            overflow: 'scroll',
            items: [
                { label: 'Chip 1', leadingIcon: <SvgLightbulb />, trailingIcon: <SvgChevronRight /> },
                { label: 'Chip 2', leadingIcon: <SvgLocalCafe />, trailingIcon: <SvgChevronRight /> },
                { label: 'Chip 3', leadingIcon: <SvgHearing />, trailingIcon: <SvgClose /> },
                { label: 'Chip 4', leadingIcon: <SvgStarOutline />, trailingIcon: <SvgClose /> },
                { label: 'Chip 5', leadingIcon: <SvgCloud />, trailingIcon: <SvgExpandMore /> },
            ],
        },
    },
    {
        label: 'Scroll: flat chips',
        propState: {
            overflow: 'scroll',
            items: [
                {
                    flat: true,
                    label: 'Chip 1',
                    leadingIcon: <SvgLightbulb />,
                    trailingBadge: { count: 9, size: 'x-small' },
                },
                {
                    flat: true,
                    label: 'Chip 2',
                    leadingIcon: <SvgLocalCafe />,
                    trailingBadge: { count: 2, size: 'x-small' },
                },
                { flat: true, label: 'Chip 3', leadingIcon: <SvgHearing />, trailingIcon: <SvgClose /> },
                {
                    flat: true,
                    label: 'Chip 4',
                    leadingIcon: <SvgStarOutline />,
                    trailingBadge: { count: 5, size: 'x-small' },
                },
                {
                    flat: true,
                    label: 'Chip 5',
                    leadingIcon: <SvgCloud />,
                    trailingBadge: { count: 3, size: 'x-small' },
                },
            ],
        },
    },
];

export const ChipGroupExample: ComponentExampleFn<ChipGroupProps> = ({ action }) => ({
    containerStyle: { width: '600px' },
    presets,
    defaultState: {
        overflow: 'wrap',
        items: [
            { label: 'Chip 1', leadingIcon: <SvgLightbulb />, trailingIcon: <SvgChevronRight /> },
            { label: 'Chip 2', leadingIcon: <SvgLocalCafe />, trailingIcon: <SvgChevronRight /> },
            { label: 'Chip 3', leadingIcon: <SvgHearing />, trailingIcon: <SvgClose /> },
            { label: 'Chip 4', leadingIcon: <SvgStarOutline />, trailingIcon: <SvgClose /> },
            { label: 'Chip 5', leadingIcon: <SvgCloud />, trailingIcon: <SvgExpandMore /> },
        ],
    },
    render: ({ props, Component }) => {
        return (
            <Component
                {...props}
                items={props.items?.map((item) => ({
                    ...item,
                    onClick: () => action('Chip clicked'),
                }))}
            />
        );
    },
});
