import { BottomNavigationProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<BottomNavigationProps>[] = [
    {
        label: 'Three options',
        propState: {
            options: [
                {
                    value: '1',
                    label: 'Item 1',
                    icon: 'StarOutline',
                    iconSelected: 'Star',
                },
                {
                    value: '2',
                    label: 'Item 2',
                    icon: 'FavoriteBorder',
                    iconSelected: 'Favorite',
                },
                {
                    value: '3',
                    label: 'Item 3',
                    icon: 'NotificationsNone',
                    iconSelected: 'Notifications',
                },
            ],
            value: '1',
            label: 'Main navigation',
        },
    },
    {
        label: 'Five options',
        propState: {
            options: [
                {
                    value: '1',
                    label: 'Item 1 with a longer label',
                    icon: 'StarOutline',
                    iconSelected: 'Star',
                },
                {
                    value: '2',
                    label: 'Item 2 with a longer label',
                    icon: 'FavoriteBorder',
                    iconSelected: 'Favorite',
                },
                {
                    value: '3',
                    label: 'Item 3 with a longer label',
                    icon: 'NotificationsNone',
                    iconSelected: 'Notifications',
                },
                {
                    value: '4',
                    label: 'Item 4 with a longer label',
                    icon: 'MailOutline',
                    iconSelected: 'Mail',
                },
                {
                    value: '5',
                    label: 'Item 5 with a longer label',
                    icon: 'HelpOutline',
                    iconSelected: 'Help',
                },
            ],
            value: '1',
            label: 'Main navigation',
        },
    },
    {
        label: 'Elevated with a badge',
        propState: {
            options: [
                {
                    value: '1',
                    label: 'Item 1',
                    icon: 'StarOutline',
                    iconSelected: 'Star',
                },
                {
                    value: '2',
                    label: 'Item 2',
                    icon: 'MailOutline',
                    iconSelected: 'Mail',
                    badge: 3,
                },
                {
                    value: '3',
                    label: 'Item 3',
                    icon: 'NotificationsNone',
                    iconSelected: 'Notifications',
                },
            ],
            value: '1',
            label: 'Main navigation',
            variant: 'elevated',
        },
    },
    {
        label: 'Disabled option',
        propState: {
            options: [
                {
                    value: '1',
                    label: 'Item 1',
                    icon: 'StarOutline',
                    iconSelected: 'Star',
                },
                {
                    value: '2',
                    label: 'Item 2',
                    icon: 'FavoriteBorder',
                    iconSelected: 'Favorite',
                    disabled: true,
                },
            ],
            value: '1',
            label: 'Main navigation',
        },
    },
];

export const BottomNavigationExample: ComponentExample<BottomNavigationProps> = {
    containerStyle: {
        height: '200px',
        width: '100%',
        padding: 0,
        justifyContent: 'end',
    },
    defaultState: {
        value: '1',
        options: presets[0].propState.options.map((option) => ({
            ...option,
            icon: undefined,
            iconSelected: undefined,
        })),
        label: 'Main navigation',
    },
    disableProps: [],
    presets,
    render: ({ props, Component }) => <Component {...props} />,
    sections: [],
    variants: false,
};
