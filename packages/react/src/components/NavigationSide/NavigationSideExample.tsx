import { NavigationSideItem, NavigationSideProps } from '.';
import { ComponentExampleFn, Preset } from '-/utils/demo';

const ONE_LEVEL: NavigationSideItem[] = [
    { label: 'Benefits overview', href: '#overview', current: true },
    { label: 'Disability benefits', href: '#disability' },
    { label: 'Retirement benefits', href: '#retirement' },
    { label: 'Survivor benefits', href: '#survivor' },
];

const TWO_LEVELS: NavigationSideItem[] = [
    { label: 'Benefits overview', href: '#overview' },
    {
        label: 'Disability benefits',
        href: '#disability',
        items: [
            { label: 'Eligibility', href: '#eligibility', current: true },
            { label: 'How to apply', href: '#apply' },
            { label: 'After you apply', href: '#after' },
        ],
    },
    {
        label: 'Retirement benefits',
        href: '#retirement',
        items: [
            { label: 'When to start', href: '#when' },
            { label: 'Working while retired', href: '#working' },
        ],
    },
    { label: 'Survivor benefits', href: '#survivor' },
];

const THREE_LEVELS: NavigationSideItem[] = [
    { label: 'Benefits overview', href: '#overview' },
    {
        label: 'Disability benefits',
        href: '#disability',
        items: [
            { label: 'Eligibility', href: '#eligibility' },
            {
                label: 'How to apply',
                href: '#apply',
                items: [
                    { label: 'Apply online', href: '#online' },
                    { label: 'Apply by phone', href: '#phone', current: true },
                    { label: 'Apply in person', href: '#in-person' },
                ],
            },
            { label: 'After you apply', href: '#after' },
        ],
    },
    { label: 'Retirement benefits', href: '#retirement' },
    { label: 'Survivor benefits', href: '#survivor' },
];

export const presets: Preset<NavigationSideProps>[] = [
    {
        label: 'Two levels',
        designPattern:
            'The usual section menu: the open branch shows its pages, the others stay folded. Click a page to move the current marker.',
        propState: { items: TWO_LEVELS },
    },
    {
        label: 'One level',
        propState: { items: ONE_LEVEL },
    },
    {
        label: 'Three levels',
        designPattern: 'The deepest USWDS recommends. Only the path to the current page opens.',
        propState: { items: THREE_LEVELS },
    },
    {
        label: 'Expand all',
        designPattern: 'A short section where seeing every page at once helps more than a compact list.',
        propState: { items: TWO_LEVELS, expandAll: true },
    },
];

/** The same tree with only the page at `href` marked current. */
function markCurrent(items: NavigationSideItem[], href: string): NavigationSideItem[] {
    return items.map((item) => ({
        ...item,
        current: item.href === href || undefined,
        items: item.items && markCurrent(item.items, href),
    }));
}

export const NavigationSideExample: ComponentExampleFn<NavigationSideProps> = ({ action }) => ({
    containerStyle: { width: '100%', maxWidth: 320 },
    defaultState: presets[0].propState,
    disableProps: ['items', 'onNavigate'],
    presets,
    render: ({ props, Component, setState }) => (
        <Component
            {...props}
            onNavigate={(item, event) => {
                event.preventDefault();
                setState({ items: markCurrent(props.items, item.href) });
                action(`Navigated to ${item.label}`);
            }}
        />
    ),
    sections: [],
    variants: false,
});
