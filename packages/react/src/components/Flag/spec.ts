import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'Flag',
    summary: 'A country flag, drawn from a built-in sprite and named by the country.',
    anatomy: [
        {
            part: 'flag',
            description: 'A square span showing one flag from the sprite, 32 pixels unless size says otherwise.',
        },
    ],
    keyboard: [],
    accessibility: {
        roles: 'img.',
        labels: 'The country or organization in English, from its code: us is "United States". aria-label overrides it, and aria-hidden hides a flag whose country is written beside it.',
        focus: 'Never focusable.',
    },
    behaviors: [
        { id: 'named-image', description: 'A two-letter code renders an image named by the country in English.' },
        { id: 'extra-flags', description: "The sprite's extra flags are named by their words, not their code." },
        { id: 'overrides', description: 'aria-label renames the flag and aria-hidden hides it.' },
        { id: 'size', description: 'size sets the width and height in pixels; 32 by default.' },
        { id: 'by-code', description: 'Flag.<code> renders the same flag as the code prop and forwards its ref.' },
        { id: 'axe-clean', description: 'A flag, sized and hidden, passes axe-core.' },
    ],
};
