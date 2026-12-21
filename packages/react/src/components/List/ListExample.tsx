import { ListProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

// Presets follow the distinctive USWDS list and icon list demos: what to bring, dos and don'ts, and icon items with a
// title and a sentence each.
export const presets: Preset<ListProps>[] = [
    {
        label: 'Bulleted',
        propState: {
            items: [
                { label: 'Bring your application number' },
                { label: 'Arrive 15 minutes before your appointment' },
                { label: 'Leave bags and large items at home' },
            ],
            ordered: false,
            variant: 'default',
            icon: undefined,
        },
    },
    {
        label: 'Numbered',
        designPattern: 'Steps that happen in order, numbered by an ol.',
        propState: {
            items: [
                { label: 'Create an account' },
                { label: 'Fill out the application' },
                { label: 'Upload your documents' },
                { label: 'Review and submit' },
            ],
            ordered: true,
            variant: 'default',
            icon: undefined,
        },
    },
    {
        label: 'Unstyled',
        propState: {
            items: [
                { label: 'Accessibility statement' },
                { label: 'Freedom of Information Act requests' },
                { label: 'Privacy policy' },
            ],
            ordered: false,
            variant: 'unstyled',
            icon: undefined,
        },
    },
    {
        label: 'Checklist',
        designPattern: 'A list-level icon replaces every bullet: what to bring to an appointment.',
        propState: {
            items: [
                { label: 'A government-issued photo ID' },
                { label: 'Proof of address from the last 60 days' },
                { label: 'Your Social Security card' },
            ],
            icon: 'CheckCircle' as never,
            iconColor: 'success',
        },
    },
    {
        label: "Dos and don'ts",
        designPattern:
            'Each item sets its own icon, color and iconLabel, so a screen reader hears "Do" or "Don\'t" before the text.',
        propState: {
            items: [
                {
                    label: 'Use plain language',
                    icon: 'CheckCircle' as never,
                    iconColor: 'success',
                    iconLabel: 'Do',
                },
                {
                    label: 'Put the most important information first',
                    icon: 'CheckCircle' as never,
                    iconColor: 'success',
                    iconLabel: 'Do',
                },
                { label: 'Use jargon or acronyms', icon: 'Cancel' as never, iconColor: 'error', iconLabel: "Don't" },
                { label: 'Write in all caps', icon: 'Cancel' as never, iconColor: 'error', iconLabel: "Don't" },
            ],
        },
    },
    {
        label: 'Rich content',
        designPattern: 'Items with a title and a description, at the large size.',
        propState: {
            items: [
                {
                    label: 'Before your visit',
                    description: 'Check the hours and closures for your local office.',
                    icon: 'Schedule' as never,
                },
                {
                    label: 'Getting there',
                    description: 'Free parking is available behind the building. Bus routes 12 and 47 stop nearby.',
                    icon: 'DirectionsBus' as never,
                },
                {
                    label: 'Need help?',
                    description: 'Call 1-800-555-0100, Monday to Friday, 8am to 6pm.',
                    icon: 'Phone' as never,
                },
            ],
            iconColor: 'primary',
            size: 'large',
        },
    },
];

export const ListExample: ComponentExample<ListProps> = {
    presets,
    containerStyle: { width: '100%', maxWidth: '560px' },
};
