import { AvatarProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<AvatarProps>[] = [
    {
        label: 'Name only',
        propState: {
            name: 'Maya Patel',
            image: undefined, // Ensure no image is set
            initials: undefined, // Ensure no initials are set
            showIcon: false,
        },
    },
    {
        label: 'One word name',
        propState: {
            name: 'Maya',
            image: undefined, // Ensure no image is set
            initials: undefined, // Ensure no initials are set
            showIcon: false,
        },
    },
    {
        label: 'With initials',
        propState: {
            name: 'Maya Rose Patel',
            initials: 'MP',
            image: undefined, // Ensure no image is set
            showIcon: false,
        },
    },
    {
        label: 'With icon',
        propState: {
            name: 'Maya Patel',
            showIcon: true,
            image: undefined, // Ensure no image is set
        },
    },
    {
        label: 'With image',
        propState: {
            name: 'Maya Patel',
            image: '/avatar-01.png',
            showIcon: false,
        },
    },
];

export const AvatarExample: ComponentExample<AvatarProps> = {
    presets,
};
