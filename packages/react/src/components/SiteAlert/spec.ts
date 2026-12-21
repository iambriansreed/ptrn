import { ComponentSpec } from '-/types/meta';

/**
 * What SiteAlert is made of, how the keyboard drives it, what it owes assistive technology, and the behaviors every
 * implementation must pass. The tests register one case per behavior id, the docs render it and the MCP serves it.
 */
export const spec: ComponentSpec = {
    name: 'SiteAlert',
    summary:
        'A full-width strip at the top of the page for news that applies to the whole site, informational or emergency, standard or slim, as in USWDS.',
    anatomy: [
        {
            part: 'site alert',
            role: 'region',
            description:
                'A full-width section labelled "Site alert" (or label), so it shows in the landmarks list. Informational is a light info background; emergency is filled with the emergency color and white text.',
        },
        { part: 'container', description: 'Holds the content to the page content width.' },
        { part: 'icon', description: 'The info or emergency icon, decorative; left out with noIcon.' },
        { part: 'header', description: 'Optional header text, a heading when headingLevel is set.' },
        { part: 'text', description: 'The body, or the children in its place, such as text with links or a list.' },
    ],
    keyboard: [],
    accessibility: {
        roles: 'A section with an aria-label, which makes it a region landmark. For an alert that appears or changes while the page is open, role adds alert (needs attention now, use sparingly) or status (advisory), as USWDS recommends. Remove a site alert from the page when it no longer applies; never hide it and reveal it later.',
        labels: 'label names the landmark and defaults to "Site alert". The header and text are the content. The icon is aria-hidden, so without a header start the text with a word that names the type, such as "Emergency:".',
        focus: 'Not focusable. Links in the text sit in the tab order where the alert sits, at the top of the page.',
    },
    behaviors: [
        { id: 'renders', description: 'The header and body render inside a region named "Site alert".' },
        {
            id: 'variant',
            description: 'variant is reflected as an attribute and picks the icon; informational is the default.',
        },
        { id: 'label', description: 'label renames the landmark.' },
        { id: 'children', description: 'Children take the place of body.' },
        { id: 'heading-level', description: 'headingLevel renders the header as a heading of that level.' },
        { id: 'slim', description: 'slim is reflected as an attribute.' },
        { id: 'no-icon', description: 'noIcon leaves out the icon; otherwise it is aria-hidden.' },
        { id: 'role', description: 'role adds a live role; without it there is none.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
