import { PopoverProps } from '.';
import { Button } from '-/components/Button';
import { Txt } from '-/components/Txt';
import { ComponentExampleFn } from '-/utils/demo';

export const PopoverExample: ComponentExampleFn<PopoverProps> = ({ action }) => ({
    render: ({ props, Component }) => {
        return (
            <>
                <Txt style={{ marginBottom: `var(--usa-spacing-1)` }}>Click for a popover</Txt>
                <Component {...props}>
                    {(triggerProps) => <Button label={`${props.placement}`} variant="secondary" {...triggerProps} />}
                </Component>
            </>
        );
    },
    presets: [
        {
            label: 'With call to action',
            propState: {
                header: 'Saved searches',
                content: 'Save a search to run it again later from the sidebar.',
                callToAction: {
                    label: 'Got it',
                    onClick: () => action('Got it clicked'),
                },
                children: () => null,
            },
        },
        {
            label: 'With both calls to action',
            propState: {
                header: 'Turn on notifications',
                content: 'Get an email when someone replies to your comments.',
                callToAction: {
                    label: 'Turn on',
                    onClick: () => action('Turn on clicked'),
                },
                secondaryCallToAction: {
                    label: 'Not now',
                    onClick: () => action('Not now clicked'),
                },
                children: () => null,
            },
        },
    ],
    variants: false,
});
