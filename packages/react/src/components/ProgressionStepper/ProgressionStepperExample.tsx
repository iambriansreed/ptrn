import { ProgressionStepperProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<ProgressionStepperProps>[] = [
    {
        label: 'Horizontal',
        propState: {
            variant: 'horizontal',
            completedStep: 2,
            steps: [{ name: 'Account' }, { name: 'Address', subtext: `Where we ship` }, { name: 'Review' }],
        },
    },
    {
        label: 'Vertical',
        propState: {
            variant: 'vertical',
            completedStep: 2,
            steps: [
                {
                    name: 'Account',
                    subtext: `Your name and email`,
                },
                {
                    name: 'Address',
                    subtext: `Where we ship`,
                },
                {
                    name: 'Review',
                    subtext: `Check your order`,
                },
            ],
        },
    },
    {
        label: 'Widget',
        propState: {
            variant: 'widget',
            completedStep: 3,
            steps: [
                { name: 'Account' },
                { name: 'Contact details' },
                { name: 'Address' },
                { name: 'Delivery' },
                { name: 'Payment' },
                { name: 'Billing address' },
                { name: 'Review' },
            ],
        },
    },
    {
        label: 'Widget (with subtext)',
        propState: {
            variant: 'widget',
            completedStep: 6,
            steps: [
                { name: 'Account' },
                { name: 'Contact details' },
                { name: 'Address' },
                { name: 'Delivery' },
                { name: 'Payment' },
                { name: 'Billing address' },
                { name: 'Review', subtext: `Check your order before you place it` },
            ],
        },
    },
];

export const ProgressionStepperExample: ComponentExample<ProgressionStepperProps> = {
    presets,
};
