import { CardProps } from '.';
import { Button } from '-/components/Button';
import { ExamplePlaceholder } from '-/components/ExamplePlaceholder';
import { ComponentExample, Preset } from '-/utils/demo';

// The presets follow the USWDS card demos: a heading, media, body and a footer button, with the media flush, inset or
// exdent, the header first, and the flag layout with the media on the left or right.
const MEDIA = <img alt="A mountain range under the sun, as a flat illustration" src="/card-media.svg" />;
const BODY = (
    <p>Plan a trip to the islands at the southern tip of the state, with coral reefs, state parks and long bridges.</p>
);
const FOOTER = <Button label="Visit Florida Keys" />;

const card = (extra: Partial<CardProps>): CardProps => ({
    variant: 'outlined',
    heading: 'Card with media',
    headingLevel: 3,
    media: MEDIA,
    children: BODY,
    footer: FOOTER,
    ...extra,
});

export const presets: Preset<CardProps>[] = [
    { label: 'Default', propState: card({ heading: 'Card', media: undefined }) },
    { label: 'Media', propState: card({}) },
    { label: 'Media inset', propState: card({ heading: 'Media inset', mediaEdge: 'inset' }) },
    { label: 'Media exdent', propState: card({ heading: 'Media exdent', mediaEdge: 'exdent' }) },
    { label: 'Header first', propState: card({ heading: 'Header first', headerFirst: true }) },
    { label: 'Flag', propState: card({ heading: 'Flag default', layout: 'flag' }) },
    {
        label: 'Flag, media right',
        propState: card({ heading: 'Flag media right inset', layout: 'flag', mediaRight: true, mediaEdge: 'inset' }),
    },
    {
        label: 'Plain surface',
        propState: {
            variant: 'elevated',
            children: (
                <ExamplePlaceholder
                    style={{
                        height: '200px',
                        // A definite width: a percentage min-width inside a card that sizes to its content cannot
                        // resolve, and browsers disagree on what it becomes (Chromium versions gave 50px and 250px).
                        width: '250px',
                        maxWidth: '100%',
                        backgroundColor: 'unset',
                    }}
                />
            ),
        },
    },
];

export const CardExample: ComponentExample<CardProps> = {
    containerStyle: { width: '100%' },
    // The USWDS demos show a card about a third of a page wide, and a flag card about two thirds.
    render: ({ props, Component }) => (
        <div style={{ width: '100%', maxWidth: props.layout === 'flag' ? '640px' : '320px', margin: '0 auto' }}>
            <Component {...props} />
        </div>
    ),
    defaultState: presets[1].propState,
    presets,
    variants: false,
};
