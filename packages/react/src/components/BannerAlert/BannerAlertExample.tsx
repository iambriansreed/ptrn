import { BannerAlertProps, BannerAlertVariant } from '.';
import { ComponentExampleFn } from '-/utils/demo';

/** What each alert in the variants section says, so the message fits its color. */
const VARIANT_CONTENT: Record<Exclude<BannerAlertVariant, 'info'>, Pick<BannerAlertProps, 'body' | 'header'>> = {
    informational: { header: 'New features are available', body: 'See what changed in the latest update.' },
    success: { header: 'Your changes were saved', body: 'Everyone on the project can see them now.' },
    warning: { header: 'Your session ends soon', body: 'Save your work so you do not lose any changes.' },
    error: { header: 'We could not save your changes', body: 'Check your connection and try again.' },
    emergency: { header: 'Office closed', body: 'Severe weather has closed this office. Do not travel here today.' },
};

export const BannerAlertExample: ComponentExampleFn<BannerAlertProps> = ({ action }) => ({
    render: ({ props, variant, Component }) => {
        const content =
            variant && variant.name === 'variant'
                ? VARIANT_CONTENT[variant.value as keyof typeof VARIANT_CONTENT]
                : undefined;
        // An empty header shows the body-only alert, as USWDS's slim and no-icon demos do.
        return <Component {...props} {...content} />;
    },
    presets: [
        {
            label: 'Emergency',
            propState: {
                variant: 'emergency',
                header: 'Office closed',
                body: 'Severe weather has closed this office. Do not travel here today.',
                headingLevel: 2,
            },
        },
        {
            label: 'Slim',
            propState: {
                slim: true,
                header: undefined,
                body: 'Applications are due by 5:00 p.m. on Friday.',
            },
        },
        {
            label: 'No icon',
            propState: {
                noIcon: true,
                header: undefined,
                body: 'Information: your profile is visible to everyone on the project.',
            },
        },
        {
            label: 'With call to action',
            propState: {
                header: 'Your trial ends in 3 days',
                body: 'Choose a plan to keep your projects and settings.',
                callToAction: {
                    label: 'Choose a plan',
                    onClick: () => action('Call to action clicked'),
                },
            },
        },
        {
            label: 'Without close button',
            propState: {
                header: 'Scheduled maintenance',
                body: 'Some features will be unavailable on Jan 24, 2026, from 1:00 to 3:00 in the morning.',
                onClose: undefined,
            },
        },
    ],
});
