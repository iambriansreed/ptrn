import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'Card',
    summary:
        'A surface that groups related content, raised off the page or outlined: a plain box, or the USWDS card with a header, media, body and footer.',
    anatomy: [
        {
            part: 'card',
            description: 'A block with rounded corners, a shadow when elevated or a border when outlined.',
        },
        { part: 'header', description: 'Holds the heading, at the level the page outline needs.' },
        {
            part: 'media',
            description:
                'An image or other media, shown first unless the header goes first. Flush, inset from the edge, or exdent over the border. In the flag layout it sits beside the content from 640px up.',
        },
        {
            part: 'body',
            description: 'The children. Without a header, media or footer they fill the card edge to edge.',
        },
        { part: 'footer', description: 'Actions or links at the foot of the card.' },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A plain block with no role. The card itself never acts: put a link or button inside it, or pass a role and the matching attributes when the whole card is one.',
        labels: 'The heading names the card for anyone reading by headings. Pass aria-labelledby pointing at the heading when the card is a region. Give the media alt text, or an empty alt when it is decorative.',
        focus: 'Never focusable itself.',
    },
    behaviors: [
        { id: 'renders-children', description: 'The children render inside the card.' },
        { id: 'variants', description: 'variant is reflected as an attribute; elevated is the default.' },
        { id: 'passes-attributes', description: 'Other attributes reach the card element.' },
        { id: 'inner-ref', description: 'innerRef receives the card element.' },
        {
            id: 'plain-surface',
            description: 'With only children the card has no parts: the children sit directly in the card.',
        },
        {
            id: 'parts',
            description:
                'A heading, media or footer gives the card its parts, in the order header, media, body, footer.',
        },
        { id: 'heading-level', description: 'The heading is an h3 by default and takes the level headingLevel names.' },
        { id: 'media-edge', description: 'mediaEdge is an attribute on the media; flush is the default.' },
        { id: 'header-first', description: 'headerFirst marks the card so the header shows above the media.' },
        {
            id: 'flag',
            description:
                'layout flag marks the card for the side-by-side layout, and mediaRight puts the media on the right.',
        },
        { id: 'axe-clean', description: 'A card with content, and every preset, passes axe-core.' },
    ],
};
