import '@ptrn/web/AvatarGroup';
import { AvatarGroupProps, AvatarItem } from '@ptrn/react/AvatarGroup';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnAvatarGroup = 'ptrn-avatar-group' as unknown as ComponentType<any>;
const PtrnAvatar = 'ptrn-avatar' as unknown as ComponentType<any>;

/** The group's demo state as attributes, in the order the markup shows them; defaults are left out. */
const groupAttributes = ({ size, max, variant }: Partial<AvatarGroupProps>) => ({
    size: size && size !== 'small' ? size : undefined,
    max: max !== undefined && max !== 5 ? max : undefined,
    variant: variant && variant !== 'stacked' ? variant : undefined,
});

/** One `items` entry as the attributes of a child `ptrn-avatar`. */
const itemAttributes = ({ name, image, initials, color, showIcon }: AvatarItem) => ({
    name,
    image: image || undefined,
    initials: initials || undefined,
    color: color && color !== 'base' ? color : undefined,
    'show-icon': showIcon ? '' : undefined,
});

/** The React demo state (the props table) rendered as the element, with each item as a child avatar. */
function AvatarGroupWc({ items = [], style, ...props }: Partial<AvatarGroupProps>) {
    return (
        <PtrnAvatarGroup {...groupAttributes(props)} style={style}>
            {items.map((item, index) => (
                <PtrnAvatar key={index} {...itemAttributes(item)} />
            ))}
        </PtrnAvatarGroup>
    );
}

const toAttributes = (attributes: Record<string, unknown>) =>
    Object.entries(attributes)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) =>
            value === '' ? ` ${key}` : ` ${key}="${String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`,
        )
        .join('');

/** The markup a Web Component user writes for the current demo state. */
function avatarGroupToHtml({ items = [], ...props }: Partial<AvatarGroupProps>) {
    const avatars = items.map((item) => `<ptrn-avatar${toAttributes(itemAttributes(item))}></ptrn-avatar>`);
    return `<ptrn-avatar-group${toAttributes(groupAttributes(props))}>\n${avatars.join('\n')}\n</ptrn-avatar-group>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-avatar-group max="3" size="medium">
    <ptrn-avatar name="Maya Patel" image="/avatar-01.png"></ptrn-avatar>
    <ptrn-avatar name="Marcus Bell" initials="MB" color="info"></ptrn-avatar>
    <ptrn-avatar name="Sofia Martinez" color="success"></ptrn-avatar>
    <ptrn-avatar name="Daniel Okafor" show-icon color="accent-cool"></ptrn-avatar>
    <ptrn-avatar name="Elena Rossi" image="/avatar-05.png"></ptrn-avatar>
</ptrn-avatar-group>`;

export const avatarGroupWc: WebComponentDemo = {
    tag: 'ptrn-avatar-group',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: AvatarGroupWc,
    toHtml: avatarGroupToHtml,
};
