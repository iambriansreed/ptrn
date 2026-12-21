import { NavigationTop, NavigationTopItem, NavigationTopLink, NavigationTopProps } from '.';
import { BannerOfficial } from '-/components/BannerOfficial';
import { ExamplePlaceholder, ExampleSeal } from '-/components/ExamplePlaceholder';
import { Footer } from '-/components/Footer';
import { Identifier } from '-/components/Identifier';
import { ComponentExampleFn, Preset } from '-/utils/demo';

const links = (section: string, labels: string[]): NavigationTopLink[] =>
    labels.map((label) => ({ label, href: `#${section}-${label.toLowerCase().replace(/[^a-z]+/g, '-')}` }));

/** A short site: one dropdown, two plain links. */
const items: NavigationTopItem[] = [
    {
        label: 'Services',
        items: links('services', ['Apply for benefits', 'Check your status', 'Find an office']),
    },
    {
        label: 'Resources',
        current: true,
        items: [
            ...links('resources', ['Forms']),
            { label: 'Guides', href: '#resources-guides', current: true },
            ...links('resources', ['Data and research']),
        ],
    },
    { label: 'News', href: '#news' },
    { label: 'About us', href: '#about' },
];

/** A big site, where each section has too many pages for a dropdown. */
const megaItems: NavigationTopItem[] = [
    {
        label: 'Benefits',
        items: links('benefits', [
            'Disability',
            'Education',
            'Health care',
            'Housing assistance',
            'Life insurance',
            'Pension',
            'Burials and memorials',
            'Careers and employment',
            'Family and caregiver',
            'Records',
            'Veteran ID cards',
            'Decision reviews',
        ]),
    },
    {
        label: 'Health',
        items: links('health', [
            'Find a doctor',
            'Prescriptions',
            'Mental health',
            'Telehealth',
            'Wellness programs',
            'Women Veterans',
            'Community care',
            'Billing',
        ]),
    },
    {
        label: 'Locations',
        items: links('locations', ['Find a location', 'Hospitals', 'Clinics', 'Vet centers', 'Cemeteries']),
    },
    { label: 'Contact', href: '#contact' },
];

const secondaryItems: NavigationTopLink[] = [
    { label: 'Contact us', href: '#contact' },
    { label: 'Sign in', href: '#sign-in' },
];

export const presets: Preset<NavigationTopProps>[] = [
    {
        label: 'Basic',
        propState: { title: 'Federal Agency Name', variant: 'basic', megamenu: false, items, secondaryItems: [] },
    },
    {
        label: 'Basic with megamenu',
        propState: {
            title: 'Federal Agency Name',
            variant: 'basic',
            megamenu: true,
            items: megaItems,
            secondaryItems: [],
        },
    },
    {
        label: 'Extended',
        propState: { title: 'Federal Agency Name', variant: 'extended', megamenu: false, items, secondaryItems },
    },
    {
        label: 'Extended with megamenu',
        propState: {
            title: 'Federal Agency Name',
            variant: 'extended',
            megamenu: true,
            items: megaItems,
            secondaryItems,
        },
    },
];

export const NavigationTopExample: ComponentExampleFn<NavigationTopProps> = ({ action }) => ({
    containerStyle: { width: '100%', padding: 0, alignItems: 'stretch', minHeight: 360, justifyContent: 'start' },
    defaultState: { title: 'Federal Agency Name', items, variant: 'basic' },
    presets,
    render: ({ props, Component }) => (
        <Component
            {...props}
            logo={<ExampleSeal />}
            // Search sits in the extended header's identity row; the basic header keeps to one row.
            onSearch={props.variant === 'extended' ? (query: string) => action(`Searched for "${query}"`) : undefined}
        />
    ),
    sections: [
        {
            title: 'With the rest of the site chrome',
            description:
                'A federal page stacks four pieces: BannerOfficial above the header, then NavigationTop, the page, Footer and Identifier. Each one is its own component so a site can drop the ones it does not need.',
            location: 'afterDemo',
            content: () => (
                <div
                    style={{
                        width: '100%',
                        border: 'var(--usa-spacing-1px) solid var(--theme-color-base-lighter)',
                        overflow: 'hidden',
                    }}
                >
                    <BannerOfficial />
                    <NavigationTop
                        items={items}
                        logo={<ExampleSeal />}
                        secondaryItems={secondaryItems}
                        title="Federal Agency Name"
                        variant="extended"
                    />
                    <div style={{ padding: 'var(--usa-spacing-5) var(--theme-site-margins-width)' }}>
                        <ExamplePlaceholder height={160} label="Page content" />
                    </div>
                    <Footer
                        agency="Federal Agency Name"
                        email="info@agency.gov"
                        links={items.map(({ label, href }) => ({ label, href: href || `#${label.toLowerCase()}` }))}
                        logo={<ExampleSeal />}
                        phone="(800) 555-0100"
                        variant="slim"
                    />
                    <Identifier
                        agencies={[{ name: 'Federal Agency Name', href: '#agency', logo: <ExampleSeal /> }]}
                        domain="domain.gov"
                        links={[
                            { label: 'About Federal Agency Name', href: '#about' },
                            { label: 'Accessibility support', href: '#accessibility' },
                            { label: 'FOIA requests', href: '#foia' },
                            { label: 'Privacy policy', href: '#privacy' },
                        ]}
                        usaGovTarget="_blank"
                    />
                </div>
            ),
        },
    ],
    variants: false,
});
