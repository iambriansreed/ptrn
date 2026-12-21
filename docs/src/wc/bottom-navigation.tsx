import '@ptrn/web/BottomNavigation';
import { BottomNavigationProps } from '@ptrn/react/BottomNavigation';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { iconSlotHtml, slottedIcon } from 'src/wc/tab-list-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnBottomNavigation = 'ptrn-bottom-navigation' as unknown as ComponentType<any>;
const PtrnBottomNavigationItem = 'ptrn-bottom-navigation-item' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The React demo state rendered as the `ptrn-bottom-navigation` element tree. */
function BottomNavigationWc({ options = [], value, label, variant, mode }: Partial<BottomNavigationProps>) {
    return (
        <PtrnBottomNavigation label={label} mode={mode} value={value} variant={variant}>
            {options.map((option, index) => (
                <PtrnBottomNavigationItem
                    badge={option.badge || undefined}
                    disabled={option.disabled ? '' : undefined}
                    key={`${option.value}-${index}`}
                    label={option.label}
                    value={option.value}
                >
                    {slottedIcon(option.icon, 'icon')}
                    {slottedIcon(option.iconSelected, 'icon-selected')}
                </PtrnBottomNavigationItem>
            ))}
        </PtrnBottomNavigation>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function bottomNavigationToHtml({ options = [], value, label, variant, mode }: Partial<BottomNavigationProps>) {
    const attrs = [
        label && `label="${escapeAttr(label)}"`,
        value && `value="${escapeAttr(value)}"`,
        variant && variant !== 'flat' && `variant="${variant}"`,
        mode && mode !== 'inline' && `mode="${mode}"`,
    ].filter(Boolean);
    const items = options
        .map((option) => {
            const itemAttrs = [
                `value="${escapeAttr(option.value)}"`,
                `label="${escapeAttr(option.label)}"`,
                option.badge && `badge="${option.badge}"`,
                option.disabled && 'disabled',
            ].filter(Boolean);
            const icons = [iconSlotHtml(option.icon, 'icon'), iconSlotHtml(option.iconSelected, 'icon-selected')]
                .filter(Boolean)
                .join('\n');
            return `<ptrn-bottom-navigation-item ${itemAttrs.join(' ')}>${icons ? `\n${icons}\n` : ''}</ptrn-bottom-navigation-item>`;
        })
        .join('\n');
    return `<ptrn-bottom-navigation${attrs.length ? ` ${attrs.join(' ')}` : ''}>\n${items}\n</ptrn-bottom-navigation>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-bottom-navigation label="Main navigation" value="home" mode="fixed">
    <ptrn-bottom-navigation-item value="home" label="Home"></ptrn-bottom-navigation-item>
    <ptrn-bottom-navigation-item value="inbox" label="Inbox" badge="3"></ptrn-bottom-navigation-item>
    <ptrn-bottom-navigation-item value="settings" label="Settings"></ptrn-bottom-navigation-item>
</ptrn-bottom-navigation>

<script>
    document.querySelector('ptrn-bottom-navigation').addEventListener('ptrn-change', (event) => {
        showView(event.detail.value);
    });
</script>`;

export const bottomNavigationWc: WebComponentDemo = {
    tag: 'ptrn-bottom-navigation',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Selecting a destination sets `value` and fires `ptrn-change`; showing its view is yours. Give each `ptrn-bottom-navigation-item` its icons as `<svg slot="icon">` and `<svg slot="icon-selected">`.',
    Wrapper: BottomNavigationWc,
    toHtml: (props) => bottomNavigationToHtml(props as Partial<BottomNavigationProps>),
};
