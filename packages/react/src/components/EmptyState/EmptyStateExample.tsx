import { EmptyStateProps } from '.';
import { ExamplePlaceholder } from '-/components/ExamplePlaceholder';
import { ComponentExampleFn, Preset } from '-/utils/demo';

export const presets: Preset<EmptyStateProps>[] = [
    {
        label: 'With custom content',
        propState: {
            callToAction: undefined,
            body: "We couldn't find any matching results. Try changing your search.",
            header: 'No results found',
            children: (
                <ExamplePlaceholder
                    label="Illustration slot or icon slot"
                    style={{
                        height: '200px',
                        width: '200px',
                    }}
                />
            ),
        },
    },
];

export const EmptyStateExample: ComponentExampleFn<EmptyStateProps> = ({ action }) => ({
    containerStyle: { width: '400px' },
    render: ({ props: { children, ...props }, Component }) => <Component {...props}>{children}</Component>,
    presets: [
        {
            label: 'With call to action',
            propState: {
                body: 'Add a card to pay for your orders.',
                header: 'No payment methods',
                callToAction: {
                    label: 'Add payment method',
                    onClick: () => action('Add payment method clicked'),
                },
                children: undefined,
            },
        },
        ...presets,
    ],
});
