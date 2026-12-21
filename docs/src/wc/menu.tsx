import '@ptrn/web/Avatar';
import '@ptrn/web/Divider';
import '@ptrn/web/ListItem';
import '@ptrn/web/Menu';
import '@ptrn/web/Switch';
import accountCircle from '@ptrn/icons/AccountCircle.svg?raw';
import help from '@ptrn/icons/Help.svg?raw';
import darkMode from '@ptrn/icons/Lightbulb.svg?raw';
import darkModeFill from '@ptrn/icons/LightbulbOutline.svg?raw';
import menuBook from '@ptrn/icons/LocalLibrary.svg?raw';
import logout from '@ptrn/icons/Logout.svg?raw';
import settings from '@ptrn/icons/Settings.svg?raw';
import license from '@ptrn/icons/Verified.svg?raw';
import { MenuProps } from '@ptrn/react/Menu';
import { ComponentType, useEffect, useRef } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { updateComponentContext } from 'src/components/ComponentProvider';
import { action } from 'src/utils/actions';
import { WebComponentDemo } from 'src/wc/types';

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** A raw `@ptrn/icons` icon in a list item's `leading` slot. */
const leading = (svg: string) => svg.trim().replace('<svg', '<svg slot="leading" aria-hidden="true"');

type DemoProps = Partial<MenuProps> & { 'data-dark-mode'?: boolean };

/** The menu the React demo renders (MenuExample.tsx), as markup, for a given dark mode switch state. */
function menuItems(darkModeOn: boolean) {
    return `<ptrn-list-item label="Maya Patel" sub-text="maya.patel@example.com">
    <ptrn-avatar slot="leading" image="/avatar-01.png" name="Maya Patel"></ptrn-avatar>
</ptrn-list-item>
<ptrn-divider inset="2"></ptrn-divider>
<ptrn-list-item href="#/my-profile" label="My profile">${leading(accountCircle)}</ptrn-list-item>
<ptrn-list-item href="#/settings" label="Settings">${leading(settings)}</ptrn-list-item>
<ptrn-list-item label="Dark mode">
    ${leading(darkModeOn ? darkModeFill : darkMode)}
    <ptrn-switch slot="trailing" aria-label="Toggle dark mode" name="dark-mode" value="dark-mode"${darkModeOn ? ' checked' : ''}></ptrn-switch>
</ptrn-list-item>
<ptrn-divider inset="2" hide-padding></ptrn-divider>
<ptrn-list-item href="#/guide-tutorial" label="Guide and tutorial">${leading(menuBook)}</ptrn-list-item>
<ptrn-list-item href="#/help-center" label="Help center">${leading(help)}</ptrn-list-item>
<ptrn-divider inset="2"></ptrn-divider>
<ptrn-list-item href="#/go-premium" label="Go premium">${leading(license)}</ptrn-list-item>
<ptrn-list-item label="Log out" role="button" clickable>${leading(logout)}</ptrn-list-item>`;
}

/** The attributes of `ptrn-menu` for the demo state. */
const menuAttributes = ({ label, role, width }: DemoProps) =>
    [
        label && `label="${escapeAttr(label)}"`,
        role && `role="${escapeAttr(String(role))}"`,
        width && `width="${escapeAttr(String(width))}"`,
        'style="padding: var(--usa-spacing-1) var(--usa-spacing-1)"',
    ]
        .filter(Boolean)
        .join(' ');

/**
 * The React demo rendered as the elements. The markup is the same as what the generator writes, so the preview and the
 * code agree; the dark mode switch and the log out item are wired as in the React demo.
 */
function MenuWc(props: DemoProps) {
    const ref = useRef<HTMLDivElement>(null);
    const darkModeOn = !!props['data-dark-mode'];
    const html = `<ptrn-menu ${menuAttributes(props)}>${menuItems(darkModeOn)}</ptrn-menu>`;

    useEffect(() => {
        const root = ref.current;
        if (!root) return undefined;
        const onChange = (event: Event) => {
            if ((event.target as Element).localName !== 'ptrn-switch') return;
            updateComponentContext((prev: Record<string, unknown>) => ({ 'data-dark-mode': !prev['data-dark-mode'] }));
            action('Dark mode toggled');
        };
        const onClick = (event: Event) => {
            if ((event.target as Element).closest?.('ptrn-list-item[label="Log out"]')) action('Log out clicked');
        };
        root.addEventListener('ptrn-change', onChange);
        root.addEventListener('click', onClick);
        return () => {
            root.removeEventListener('ptrn-change', onChange);
            root.removeEventListener('click', onClick);
        };
    }, []);

    return <div dangerouslySetInnerHTML={{ __html: html }} ref={ref} style={{ display: 'contents' }} />;
}

/** The markup a Web Component user writes for the current demo state. */
function menuToHtml(props: Record<string, unknown>) {
    const demo = props as DemoProps;
    return `<ptrn-menu ${menuAttributes(demo)}>\n${menuItems(!!demo['data-dark-mode'])}\n</ptrn-menu>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-menu label="Account" role="menu">
    <ptrn-list-item label="My profile" role="menuitem" clickable></ptrn-list-item>
    <ptrn-list-item label="Settings" role="menuitem" clickable></ptrn-list-item>
    <ptrn-divider></ptrn-divider>
    <ptrn-list-item label="Log out" role="menuitem" clickable></ptrn-list-item>
</ptrn-menu>`;

export const menuWc: WebComponentDemo = {
    tag: 'ptrn-menu',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Fill the menu with `ptrn-list-item` and `ptrn-divider` elements, and give it a `role` and a `label` when the items follow a menu or listbox pattern.',
    Wrapper: MenuWc as ComponentType<any>,
    toHtml: menuToHtml,
};
