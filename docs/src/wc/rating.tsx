import '@ptrn/web/Rating';
import { RatingProps } from '@ptrn/react/Rating';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { Attributes, defined, elementHtml, flag, useElementEvent } from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnRating = 'ptrn-rating' as unknown as ComponentType<any>;

/** React makes the rating interactive when it has an `onChange`; the element has the `interactive` attribute. */
const ratingAttributes = (props: Partial<RatingProps>): Attributes => ({
    value: typeof props.value === 'number' ? props.value : undefined,
    size: props.size && props.size !== 'medium' ? props.size : undefined,
    interactive: flag(typeof props.onChange === 'function'),
});

/** The React demo state (the props table) rendered as the element; choosing updates the state as onChange does. */
function RatingWc(props: Partial<RatingProps>) {
    const ref = useElementEvent<CustomEvent<{ value: number }>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value),
    );
    return <PtrnRating {...defined(ratingAttributes(props))} ref={ref} />;
}

/** The markup a Web Component user writes for the current demo state. */
const ratingToHtml = (props: Record<string, unknown>) =>
    elementHtml('ptrn-rating', ratingAttributes(props as Partial<RatingProps>));

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-rating value="4.5" size="large"></ptrn-rating>

<form>
    <ptrn-rating interactive name="stars"></ptrn-rating>
</form>`;

export const ratingWc: WebComponentDemo = {
    tag: 'ptrn-rating',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. A rating is read-only unless it has `interactive`; an interactive rating fires `ptrn-change` and, with a `name`, submits the chosen number with its form.',
    Wrapper: RatingWc,
    toHtml: ratingToHtml,
};
