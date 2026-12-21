import '@ptrn/web/Avatar';
import '@ptrn/web/BadgeDot';
import '@ptrn/web/Button';
import { BadgeDotProps } from '@ptrn/react/BadgeDot';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnBadgeDot = 'ptrn-badge-dot' as unknown as ComponentType<any>;
const PtrnAvatar = 'ptrn-avatar' as unknown as ComponentType<any>;
const PtrnButton = 'ptrn-button' as unknown as ComponentType<any>;

/** What the dot is attached to in the React example (`BadgeDotExample.tsx`): a button when outlined, else an avatar. */
const attachedTo = (outline?: boolean) =>
    outline ? <PtrnButton label="Button" size="large" /> : <PtrnAvatar image="/avatar-01.png" name="Maya Patel" />;
const attachedToHtml = (outline?: boolean) =>
    outline
        ? '<ptrn-button label="Button" size="large"></ptrn-button>'
        : '<ptrn-avatar image="/avatar-01.png" name="Maya Patel"></ptrn-avatar>';

/** The demo state as attributes, in the order the markup shows them. */
const attributes = ({ color, size, outline }: Partial<BadgeDotProps>) => ({
    color: color && color !== 'primary' ? color : undefined,
    size: size && size !== 6 ? size : undefined,
    outline: outline ? '' : undefined,
});

/** The React demo state (the props table) rendered as the element. */
function BadgeDotWc(props: Partial<BadgeDotProps>) {
    return <PtrnBadgeDot {...attributes(props)}>{attachedTo(props.outline)}</PtrnBadgeDot>;
}

/** The markup a Web Component user writes for the current demo state. */
function badgeDotToHtml(props: Partial<BadgeDotProps>) {
    const attrs = Object.entries(attributes(props))
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => (value === '' ? key : `${key}="${value}"`));
    return `<ptrn-badge-dot${attrs.map((attr) => ` ${attr}`).join('')}>\n${attachedToHtml(props.outline)}\n</ptrn-badge-dot>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<!-- The dot is decorative: the element it marks says what it means in its label. -->
<ptrn-badge-dot color="secondary" size="12" outline>
    <ptrn-button variant="secondary" aria-label="Messages, new">Messages</ptrn-button>
</ptrn-badge-dot>`;

export const badgeDotWc: WebComponentDemo = {
    tag: 'ptrn-badge-dot',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: BadgeDotWc,
    toHtml: badgeDotToHtml,
};
