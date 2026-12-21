import '@ptrn/web/MenuButton';
import { MenuButtonItem, MenuButtonProps } from '@ptrn/react/MenuButton';
import { ComponentType, isValidElement } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { action } from 'src/utils/actions';
import { attrs, flag, iconHtml, slotted } from 'src/wc/demo-html';
import { useElementEvent } from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnMenuButton = 'ptrn-menu-button' as unknown as ComponentType<any>;
const PtrnMenuButtonItem = 'ptrn-menu-button-item' as unknown as ComponentType<any>;

type Props = Partial<MenuButtonProps> & { icon?: unknown; 'icon:icon-name'?: string };

/** The React props as attributes, left out at their defaults. */
const attributes = (props: Props) => ({
    label: props.label,
    'icon-only': !!props.iconOnly,
    size: props.size && props.size !== 'medium' ? props.size : undefined,
    variant: props.variant && props.variant !== 'secondary' ? props.variant : undefined,
    width: props.width && props.width !== 'hug' ? props.width : undefined,
    disabled: !!props.disabled,
    placement: props.placement && props.placement !== 'bottom-start' ? props.placement : undefined,
    'menu-width': props.menuWidth && props.menuWidth !== 'fit-content' ? props.menuWidth : undefined,
    'menu-label': props.menuLabel,
    'scroll-limit': props.scrollLimit,
    'aria-label': props['aria-label'],
});

const itemAttributes = ({ label, href, subText, disabled }: MenuButtonItem) => ({
    label,
    href,
    'sub-text': subText,
    disabled: !!disabled,
});

/** The React demo state as the element; a chosen action is logged in the action panel, as the React demo does. */
function MenuButtonWc(props: Props) {
    const { items = [] } = props;
    const ref = useElementEvent<CustomEvent<{ label: string }>>('ptrn-select', (event) =>
        action(`${event.detail.label} chosen`),
    );
    const attributeProps = Object.fromEntries(
        Object.entries(attributes(props)).map(([key, value]) => [
            key,
            typeof value === 'boolean' ? flag(value) : value,
        ]),
    );
    return (
        <PtrnMenuButton {...attributeProps} ref={ref}>
            {slotted(props.icon as never, 'icon')}
            {items.map((item, index) => {
                const { disabled, ...rest } = itemAttributes(item);
                return (
                    <PtrnMenuButtonItem key={`${item.label}-${index}`} {...rest} disabled={flag(disabled)}>
                        {isValidElement(item.leading) ? item.leading : null}
                    </PtrnMenuButtonItem>
                );
            })}
        </PtrnMenuButton>
    );
}

/** The markup a Web Component user writes for the current demo state. */
async function menuButtonToHtml(props: Props) {
    const icon = await iconHtml(props['icon:icon-name'] ?? props.icon, 'icon');
    const items = await Promise.all(
        (props.items ?? []).map(async (item) => {
            const leading = await iconHtml(item.leading, '');
            return `<ptrn-menu-button-item${attrs(itemAttributes(item))}>${leading}</ptrn-menu-button-item>`;
        }),
    );
    return `<ptrn-menu-button${attrs(attributes(props))}>\n${[icon, ...items].filter(Boolean).join('\n')}\n</ptrn-menu-button>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-menu-button label="More actions">
    <ptrn-menu-button-item label="Share"></ptrn-menu-button-item>
    <ptrn-menu-button-item label="Duplicate"></ptrn-menu-button-item>
    <ptrn-menu-button-item label="Help center" href="#/help" sub-text="Guides and contact"></ptrn-menu-button-item>
</ptrn-menu-button>

<script type="module">
    // Each item fires ptrn-select when chosen, after the menu closes; it bubbles to the menu button.
    document.querySelector('ptrn-menu-button').addEventListener('ptrn-select', (event) => console.log(event.detail.label));
</script>`;

export const menuButtonWc: WebComponentDemo = {
    tag: 'ptrn-menu-button',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each action is a `ptrn-menu-button-item`, with an icon inside it to show before the label; it fires `ptrn-select` when chosen, or follows its `href`. The button icon goes in `slot="icon"`.',
    Wrapper: MenuButtonWc,
    toHtml: (props) => menuButtonToHtml(props as Props),
};
