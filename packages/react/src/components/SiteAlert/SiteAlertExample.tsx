import { SiteAlertProps } from '.';
import { ComponentExampleFn, Preset } from '-/utils/demo';

const FALLBACK_BODY = 'Online services will be unavailable on Saturday from 1:00 to 5:00 a.m. ET.';

/** The USWDS site alert demos: each type, standard and slim, with and without a heading or icon, and a list. */
export const presets: Preset<SiteAlertProps>[] = [
    {
        label: 'Informational',
        propState: {
            header: 'Scheduled maintenance',
            body: FALLBACK_BODY,
            headingLevel: 2,
        },
    },
    {
        label: 'Emergency',
        propState: {
            variant: 'emergency',
            header: 'Office closures',
            body: 'All field offices are closed today because of severe weather. Do not travel to an office.',
            headingLevel: 2,
        },
    },
    {
        label: 'Slim',
        propState: {
            slim: true,
            body: 'Applications for the spring term close on March 1.',
        },
    },
    {
        label: 'Slim emergency',
        propState: {
            variant: 'emergency',
            slim: true,
            body: 'Emergency: phone lines are down. Use the online form to reach us.',
        },
    },
    {
        label: 'No icon',
        propState: {
            noIcon: true,
            body: 'Information: new filing rules start January 1.',
        },
    },
    {
        label: 'With a list',
        propState: {
            header: 'Service changes',
            headingLevel: 2,
            children: (
                <ul>
                    <li>Online payments are back after this morning’s outage.</li>
                    <li>Phone hours are 8:00 a.m. to 6:00 p.m. ET this week.</li>
                </ul>
            ),
        },
    },
];

export const SiteAlertExample: ComponentExampleFn<SiteAlertProps> = () => ({
    containerStyle: { width: '100%' },
    presets,
    render: ({ props, Component }) => <Component {...props} body={props.body || FALLBACK_BODY} />,
});
