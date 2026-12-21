import '@ptrn/web/TabGroup';
import { TabGroupProps } from '@ptrn/react/TabGroup';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { iconSlotHtml, slottedIcon } from 'src/wc/tab-list-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnTabGroup = 'ptrn-tab-group' as unknown as ComponentType<any>;
const PtrnTabGroupItem = 'ptrn-tab-group-item' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The React demo state rendered as the `ptrn-tab-group` element tree. */
function TabGroupWc({ options = [], value, label, size, width, showTrail }: Partial<TabGroupProps>) {
    return (
        <PtrnTabGroup label={label} show-trail={showTrail ? '' : undefined} size={size} value={value} width={width}>
            {options.map((option, index) => (
                <PtrnTabGroupItem
                    badge={option.badge || undefined}
                    disabled={option.disabled ? '' : undefined}
                    key={`${option.value}-${index}`}
                    label={option.label}
                    value={option.value}
                >
                    {slottedIcon(option.icon, 'icon')}
                    {slottedIcon(option.iconSelected, 'icon-selected')}
                </PtrnTabGroupItem>
            ))}
        </PtrnTabGroup>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function tabGroupToHtml({ options = [], value, label, size, width, showTrail }: Partial<TabGroupProps>) {
    const attrs = [
        label && `label="${escapeAttr(label)}"`,
        value && `value="${escapeAttr(value)}"`,
        size && size !== 'medium' && `size="${size}"`,
        width && width !== 'hug' && `width="${width}"`,
        showTrail && 'show-trail',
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
            return `<ptrn-tab-group-item ${itemAttrs.join(' ')}>${icons ? `\n${icons}\n` : ''}</ptrn-tab-group-item>`;
        })
        .join('\n');
    return `<ptrn-tab-group${attrs.length ? ` ${attrs.join(' ')}` : ''}>\n${items}\n</ptrn-tab-group>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-tab-group label="Sections" value="1">
    <ptrn-tab-group-item value="1" label="Option 1" aria-controls="panel-1"></ptrn-tab-group-item>
    <ptrn-tab-group-item value="2" label="Option 2" aria-controls="panel-2"></ptrn-tab-group-item>
    <ptrn-tab-group-item value="3" label="Option 3" aria-controls="panel-3"></ptrn-tab-group-item>
</ptrn-tab-group>
<div id="panel-1" role="tabpanel">Panel one</div>
<div id="panel-2" role="tabpanel" hidden>Panel two</div>
<div id="panel-3" role="tabpanel" hidden>Panel three</div>

<script>
    document.querySelector('ptrn-tab-group').addEventListener('ptrn-change', (event) => {
        document.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
            panel.hidden = panel.id !== \`panel-\${event.detail.value}\`;
        });
    });
</script>`;

export const tabGroupWc: WebComponentDemo = {
    tag: 'ptrn-tab-group',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Selecting a tab sets `value` and fires `ptrn-change`; each `ptrn-tab-group-item` is the tab itself, so point it at its panel with `aria-controls`.',
    Wrapper: TabGroupWc,
    toHtml: tabGroupToHtml,
};
