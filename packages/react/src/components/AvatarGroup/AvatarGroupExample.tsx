import { AvatarGroupProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const BLUE = 'info' as const;
const GREEN = 'success' as const;
const PURPLE = 'accent-cool' as const;

export const presets: Preset<AvatarGroupProps>[] = [
    {
        label: 'Stacked',
        propState: {
            items: [
                { name: 'Maya Patel', image: '/avatar-01.png' },
                { name: 'Marcus Bell', initials: 'MB', color: BLUE },
                { name: 'Sofia Martinez', initials: 'SM', showIcon: false, color: GREEN },
                { name: 'Daniel Okafor', showIcon: true, color: PURPLE },
            ],
            variant: 'stacked' as AvatarGroupProps['variant'],
            max: 10,
        },
    },
    {
        label: 'Stacked with overflow',
        propState: {
            items: [
                {
                    name: 'Maya Patel',
                    image: '/avatar-01.png',
                },
                {
                    name: 'Marcus Bell',
                    image: '/avatar-02.png',
                },
                {
                    name: 'Sofia Martinez',
                    image: '/avatar-03.png',
                },
                {
                    name: 'Daniel Okafor',
                    image: '/avatar-04.png',
                },
                {
                    name: 'Elena Rossi',
                    image: '/avatar-05.png',
                },
                { name: 'Kwame Mensah', image: '/avatar-06.png' },
                { name: 'Aiko Tanaka', image: '/avatar-07.png' },
                { name: 'Omar Haddad', image: '/avatar-08.png' },
                { name: 'Fatima Rahman', image: '/avatar-09.png' },
                { name: 'Liam Murphy', image: '/avatar-10.png' },
                { name: 'Amara Johnson', image: '/avatar-11.png' },
            ],
            variant: 'stacked' as AvatarGroupProps['variant'],
            max: 5,
        },
    },
];

export const AvatarGroupExample: ComponentExample<AvatarGroupProps> = {
    presets,
    render: ({ props, Component, preset }) => <Component key={preset?.label} {...props} />,
    variants: false,
};
