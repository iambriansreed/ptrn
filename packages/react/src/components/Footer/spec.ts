import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'Footer',
    summary:
        'The bottom of a site: a "Return to top" link, the footer navigation, and the agency name, logo, social links and contact details, in a slim, medium or big layout.',
    anatomy: [
        {
            part: 'footer',
            role: 'contentinfo',
            description: 'The footer element, the contentinfo landmark at page level.',
        },
        {
            part: 'return to top',
            role: 'link',
            description: 'A link to #top, which browsers scroll to the top of the page; on by default.',
        },
        { part: 'navigation', role: 'navigation', description: 'The footer links, named by label.' },
        {
            part: 'columns',
            description: 'Big footer only: each link with links heads a column, its heading at headingLevel.',
        },
        { part: 'aside', description: 'children, beside the links, such as a sign-up form.' },
        { part: 'agency', description: 'The logo, decorative, and the agency name.' },
        { part: 'social links', role: 'link', description: 'Icon links named for their network.' },
        { part: 'contact', description: 'The contact heading, and the phone and email as tel: and mailto: links.' },
    ],
    keyboard: [{ keys: ['Tab'], description: 'Moves through the links in reading order.' }],
    accessibility: {
        roles: 'The footer and its nav are landmarks. Contact details sit in an address element.',
        labels: 'The navigation is named by label (default "Footer"). Each social link is named for its network, or by its label. Icons and the logo are hidden.',
        focus: 'Nothing moves focus; links are in reading order.',
        targetSize: 24,
    },
    behaviors: [
        { id: 'renders', description: 'The links render in the named navigation inside the footer.' },
        { id: 'variant', description: 'variant is reflected; only big sets columns with headings at headingLevel.' },
        {
            id: 'return-to-top',
            description: 'A "Return to top" link is shown by default and hidden with returnToTop false.',
        },
        { id: 'social', description: 'Social links are named for their network unless a label is given.' },
        { id: 'contact', description: 'phone and email become tel: and mailto: links inside an address.' },
        { id: 'aside', description: 'children render beside the links.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
