import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'Identifier',
    summary:
        'The band at the bottom of a federal site that names the agency behind it, carries the required links and points to USA.gov.',
    anatomy: [
        {
            part: 'masthead',
            role: 'region',
            description: 'The agency logos, decorative, the domain, and "An official website of the" agency names.',
        },
        { part: 'agency', role: 'link', description: 'Each agency name, linked when it has an href.' },
        { part: 'disclaimer', description: 'The taxpayer expense sentence; only with taxpayerDisclaimer.' },
        { part: 'required links', role: 'navigation', description: 'The required links, in a list.' },
        { part: 'USA.gov', role: 'region', description: 'A line that links to USA.gov or USAGov en Español.' },
    ],
    keyboard: [{ keys: ['Tab'], description: 'Moves through the agency links, required links and USA.gov link.' }],
    accessibility: {
        roles: 'The masthead and USA.gov line are named sections (regions); the required links are a named nav.',
        labels: 'The landmarks are named "Agency identifier", "Important links" and "U.S. government information and services", or the Spanish. Logos are hidden: the agency names are in the text.',
        focus: 'Nothing moves focus.',
        targetSize: 24,
    },
    behaviors: [
        { id: 'renders', description: 'The domain, the agency name and the required links render in their landmarks.' },
        { id: 'agencies', description: 'Several agencies are joined with "and the"; an agency with href is a link.' },
        {
            id: 'usagov',
            description:
                'The USA.gov line is on by default and hidden with usaGov false; usaGovTarget _blank opens it in a new tab, safely.',
        },
        { id: 'disclaimer', description: 'taxpayerDisclaimer adds the taxpayer expense sentence.' },
        { id: 'lang', description: 'lang es renders the Spanish text and links to USAGov en Español.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
