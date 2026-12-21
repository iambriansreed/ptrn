import { ListCollectionProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const ARTICLES: ListCollectionProps['items'] = [
    {
        heading: 'New office hours start in January',
        href: '#office-hours',
        description: 'Field offices will open at 8am on weekdays and stay open until 6pm on Thursdays.',
        date: '2026-12-02',
        meta: ['By Office of Public Affairs'],
        tags: ['Announcement'],
        isNew: true,
    },
    {
        heading: 'How we cut application wait times by half',
        href: '#wait-times',
        description: 'Plain-language forms and a new document checklist mean fewer applications come back incomplete.',
        date: '2026-11-14',
        meta: ['By Maya Patel', 'Digital Service'],
        tags: ['Case study', 'Forms'],
    },
    {
        heading: 'Annual report on program accessibility',
        href: '#accessibility-report',
        description: 'Our yearly look at how people with disabilities use our services, and what we changed.',
        date: '2026-10-01',
        meta: ['Report', 'PDF, 2.4 MB'],
        tags: ['Accessibility'],
    },
];

// Presets follow the distinctive USWDS collection demos: the default list of articles, thumbnails, calendar dates for
// events, the condensed list and headings only with the source of each link.
export const presets: Preset<ListCollectionProps>[] = [
    { label: 'Articles', propState: { items: ARTICLES } },
    {
        label: 'Thumbnails',
        designPattern: 'Each item has an image to the left of the text, at its own proportions.',
        propState: {
            items: ARTICLES.map((item, i) => ({
                ...item,
                thumbnailSrc: `/collection-0${i + 1}.svg`,
                thumbnailAlt: '',
            })),
        },
    },
    {
        label: 'Events',
        designPattern: 'Calendar dates: the month and day in a block beside each event.',
        propState: {
            dateStyle: 'calendar',
            items: [
                {
                    heading: 'Free tax help for seniors',
                    href: '#tax-help',
                    description: 'Volunteers help you file at no cost. Bring last year’s return and your ID.',
                    date: '2027-02-12',
                    meta: ['10am to 2pm', 'Central Library'],
                    tags: ['In person'],
                },
                {
                    heading: 'Small business grant information session',
                    href: '#grant-session',
                    description: 'Learn who qualifies and how to apply before the March deadline.',
                    date: '2027-02-19',
                    meta: ['1pm to 2pm', 'Online'],
                    tags: ['Virtual'],
                },
                {
                    heading: 'Public comment: downtown transit plan',
                    href: '#transit-comment',
                    date: '2027-03-04',
                    meta: ['6pm to 8pm', 'City Hall, Room 200'],
                    tags: ['Public meeting'],
                },
            ],
        },
    },
    {
        label: 'Condensed',
        designPattern: 'Headings, dates and meta only, tighter together, for a sidebar or an archive.',
        propState: { condensed: true, items: ARTICLES },
    },
    {
        label: 'Headings only',
        designPattern: 'Like the USWDS headings-only demo: each link names its source, with a globe for other sites.',
        propState: {
            condensed: true,
            items: [
                {
                    heading: 'The eight principles of mobile-friendliness',
                    href: '#mobile-principles',
                    meta: ['Digital.gov'],
                    metaIcon: 'Public' as never,
                },
                {
                    heading: 'Plain language guidelines',
                    href: '#plain-language',
                    meta: ['PlainLanguage.gov'],
                    metaIcon: 'Public' as never,
                },
                { heading: 'A news item on our own site', href: '#our-news' },
            ],
        },
    },
];

export const ListCollectionExample: ComponentExample<ListCollectionProps> = {
    presets,
    containerStyle: { width: '100%', maxWidth: '640px' },
};
