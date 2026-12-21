import { NavigationInPageProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<NavigationInPageProps>[] = [
    {
        label: 'Read from the page',
        propState: {},
    },
    {
        label: 'Sections only',
        propState: { headingSelector: 'h2' },
    },
    {
        label: 'Given items',
        propState: {
            items: [
                { label: 'Before you apply', href: '#before-you-apply' },
                { label: 'Apply in person', href: '#apply-in-person' },
                { label: 'Gather your documents', href: '#gather-your-documents', level: 3 },
                { label: 'Pay the fees', href: '#pay-the-fees', level: 3 },
                { label: 'Track your application', href: '#track-your-application' },
            ],
        },
    },
];

// Heading sizes for a page of body copy, not the docs site's display headings.
const h2 = { fontSize: 22, lineHeight: 1.3, margin: '24px 0 8px' };
const h3 = { fontSize: 18, lineHeight: 1.3, margin: '20px 0 8px' };

const paragraph = (
    <p style={{ margin: '0 0 16px', maxWidth: '60ch', lineHeight: 1.6 }}>
        Plan for at least six weeks from the day you apply to the day your passport arrives. Expedited service shortens
        that to two or three weeks for an added fee, and an urgent trip within 14 days can be booked at an agency.
    </p>
);

/** A guide long enough to scroll, with h2 sections and h3 steps. */
const article = (articleId: string) => (
    <div
        aria-label="Apply for a passport"
        data-demo-article={articleId}
        role="region"
        style={{ flex: '1 1 0', minWidth: 0, height: 380, overflowY: 'auto', paddingRight: 16 }}
        // A region that scrolls must take focus, so keyboard users can scroll it.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
    >
        <h2 id="before-you-apply" style={{ ...h2, marginTop: 0 }}>
            Before you apply
        </h2>
        {paragraph}
        {paragraph}
        <h2 id="apply-in-person" style={h2}>
            Apply in person
        </h2>
        {paragraph}
        <h3 id="gather-your-documents" style={h3}>
            Gather your documents
        </h3>
        {paragraph}
        <h3 id="pay-the-fees" style={h3}>
            Pay the fees
        </h3>
        {paragraph}
        <h2 id="track-your-application" style={h2}>
            Track your application
        </h2>
        {paragraph}
        {paragraph}
        {paragraph}
    </div>
);

export const NavigationInPageExample: ComponentExample<NavigationInPageProps> = {
    containerStyle: { width: '100%' },
    defaultState: presets[0].propState,
    disableProps: ['contentSelector', 'items', 'sticky'],
    presets,
    render: ({ props, Component, id }) => (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'flex-start' }}>
            {article(id)}
            <div style={{ flex: '0 0 220px' }}>
                <Component {...props} contentSelector={`[data-demo-article="${id}"]`} sticky={false} />
            </div>
        </div>
    ),
    // Each pattern is a playground with its own guide to read: the bare component would read the whole docs page,
    // since contentSelector defaults to main.
    sections: [
        {
            title: 'Read from the page',
            description:
                'A long guide with h2 sections and h3 steps. Scroll the article and the current section follows; pick a section to jump to it.',
            location: 'beforeDemo',
            content: ({ CodePlayground }) => (
                <CodePlayground
                    defaultCode={`import { NavigationInPage } from '@ptrn/react/NavigationInPage';

<div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
    <div
        aria-label="Apply for a passport"
        data-guide="guide-read"
        role="region"
        style={{ flex: 1, height: 240, overflowY: 'auto' }}
        tabIndex={0}
    >
        <h2 id="guide-read-before">Before you apply</h2>
        <p>Plan for at least six weeks from the day you apply to the day your passport arrives.</p>
        <h2 id="guide-read-in-person">Apply in person</h2>
        <p>Book an appointment at an acceptance facility near you.</p>
        <h3 id="guide-read-documents">Gather your documents</h3>
        <p>Bring proof of citizenship, a photo guide-read and a passport photo.</p>
        <h3 id="guide-read-fees">Pay the fees</h3>
        <p>Pay the application fee and the execution fee separately.</p>
        <h2 id="guide-read-track">Track your application</h2>
        <p>Check the status online about two weeks after you apply.</p>
    </div>
    <div style={{ width: 220 }}>
        <NavigationInPage contentSelector='[data-guide="guide-read"]' sticky={false} />
    </div>
</div>;`}
                />
            ),
        },
        {
            title: 'Sections only',
            description: 'Only the h2 sections, for a page whose subsections would make the list too long.',
            location: 'beforeDemo',
            content: ({ CodePlayground }) => (
                <CodePlayground
                    defaultCode={`import { NavigationInPage } from '@ptrn/react/NavigationInPage';

<div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
    <div
        aria-label="Apply for a passport"
        data-guide="guide-h2"
        role="region"
        style={{ flex: 1, height: 240, overflowY: 'auto' }}
        tabIndex={0}
    >
        <h2 id="guide-h2-before">Before you apply</h2>
        <p>Plan for at least six weeks from the day you apply to the day your passport arrives.</p>
        <h2 id="guide-h2-in-person">Apply in person</h2>
        <p>Book an appointment at an acceptance facility near you.</p>
        <h3 id="guide-h2-documents">Gather your documents</h3>
        <p>Bring proof of citizenship, a photo guide-h2 and a passport photo.</p>
        <h3 id="guide-h2-fees">Pay the fees</h3>
        <p>Pay the application fee and the execution fee separately.</p>
        <h2 id="guide-h2-track">Track your application</h2>
        <p>Check the status online about two weeks after you apply.</p>
    </div>
    <div style={{ width: 220 }}>
        <NavigationInPage contentSelector='[data-guide="guide-h2"]' headingSelector="h2" sticky={false} />
    </div>
</div>;`}
                />
            ),
        },
        {
            title: 'Given items',
            description: 'The sections passed in, for server rendering or headings that are not in the DOM yet.',
            location: 'beforeDemo',
            content: ({ CodePlayground }) => (
                <CodePlayground
                    defaultCode={`import { NavigationInPage } from '@ptrn/react/NavigationInPage';

<div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
    <div
        aria-label="Apply for a passport"
        data-guide="guide-items"
        role="region"
        style={{ flex: 1, height: 240, overflowY: 'auto' }}
        tabIndex={0}
    >
        <h2 id="guide-items-before">Before you apply</h2>
        <p>Plan for at least six weeks from the day you apply to the day your passport arrives.</p>
        <h2 id="guide-items-in-person">Apply in person</h2>
        <p>Book an appointment at an acceptance facility near you.</p>
        <h3 id="guide-items-documents">Gather your documents</h3>
        <p>Bring proof of citizenship, a photo guide-items and a passport photo.</p>
        <h3 id="guide-items-fees">Pay the fees</h3>
        <p>Pay the application fee and the execution fee separately.</p>
        <h2 id="guide-items-track">Track your application</h2>
        <p>Check the status online about two weeks after you apply.</p>
    </div>
    <div style={{ width: 220 }}>
        <NavigationInPage
            items={[
                { label: 'Before you apply', href: '#guide-items-before' },
                { label: 'Apply in person', href: '#guide-items-in-person' },
                { label: 'Gather your documents', href: '#guide-items-documents', level: 3 },
                { label: 'Pay the fees', href: '#guide-items-fees', level: 3 },
                { label: 'Track your application', href: '#guide-items-track' },
            ]}
            sticky={false}
        />
    </div>
</div>;`}
                />
            ),
        },
    ],
    variants: false,
};
