import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'BannerOfficial',
    summary:
        'The "An official website of the United States government" bar for the top of a government site, with a panel that explains the .gov or .mil domain and HTTPS.',
    anatomy: [
        {
            part: 'banner',
            role: 'region',
            description: 'A section named for the official site notice, in the banner language.',
        },
        { part: 'flag', description: 'A small U.S. flag, decorative.' },
        { part: 'official text', description: '"An official website of the United States government".' },
        {
            part: 'toggle',
            role: 'button',
            description: '"Here\'s how you know", which opens and closes the panel.',
        },
        {
            part: 'panel',
            description: 'Two notes: what the .gov or .mil domain means, and what the HTTPS lock means.',
        },
    ],
    keyboard: [{ keys: ['Enter', 'Space'], description: 'On the toggle, open or close the panel.' }],
    accessibility: {
        roles: 'The banner is a section with an accessible name, so it is a region landmark. The toggle has aria-expanded and aria-controls pointing at the panel; the closed panel is hidden.',
        labels: 'The section is named "Official website of the United States government" (or the Spanish). The toggle is named by its text. The lock glyph in the HTTPS note is an img named "Locked padlock"; the other icons and the flag are hidden.',
        focus: 'Only the toggle takes focus; opening the panel does not move focus.',
        targetSize: 24,
    },
    behaviors: [
        { id: 'renders-official-text', description: 'The official text and the toggle render in a named region.' },
        {
            id: 'toggle-panel',
            description:
                'The panel starts closed (or open with defaultOpen); the toggle flips it and its aria-expanded.',
        },
        { id: 'domain', description: 'domain mil changes the wording from .gov to .mil.' },
        { id: 'lang', description: 'lang es renders the Spanish wording and sets lang on the section.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
