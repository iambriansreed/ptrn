import '@ptrn/web/Button';
import '@ptrn/web/Tooltip';
import { TooltipProps } from '@ptrn/react/Tooltip';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnTooltip = 'ptrn-tooltip' as unknown as ComponentType<any>;
const PtrnButton = 'ptrn-button' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const escapeText = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/**
 * The trigger's label. The React demo renders its trigger with a render function that returns a Button; the element
 * wires the trigger itself, so the demo calls the function with no trigger props and slots a `ptrn-button` with the
 * same label.
 */
const triggerLabel = (children: TooltipProps['children'] | undefined): string => {
    if (typeof children !== 'function') return 'No hover';
    const { label, children: text } = children({}).props as { children?: unknown; label?: unknown };
    return String(label ?? text ?? '');
};

/** The React demo state (the props table) rendered as the element. */
function TooltipWc({ children, label, placement, disabled, showTail = true }: Partial<TooltipProps>) {
    return (
        <PtrnTooltip
            disabled={disabled ? '' : undefined}
            hide-tail={showTail ? undefined : ''}
            label={label}
            placement={placement}
        >
            <PtrnButton variant="secondary">{triggerLabel(children)}</PtrnButton>
        </PtrnTooltip>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function tooltipToHtml({ children, label, placement, disabled, showTail = true }: Partial<TooltipProps>) {
    const attrs = [
        `label="${escapeAttr(label ?? '')}"`,
        placement && `placement="${placement}"`,
        disabled && 'disabled',
        !showTail && 'hide-tail',
    ].filter(Boolean);
    return `<ptrn-tooltip ${attrs.join(' ')}>\n<ptrn-button variant="secondary">${escapeText(triggerLabel(children))}</ptrn-button>\n</ptrn-tooltip>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-tooltip label="Saves your work" placement="top">
    <ptrn-button variant="secondary">Save</ptrn-button>
</ptrn-tooltip>`;

export const tooltipWc: WebComponentDemo = {
    tag: 'ptrn-tooltip',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. The first child element is the trigger: the tooltip shows while it is hovered or focused.',
    Wrapper: TooltipWc,
    toHtml: tooltipToHtml,
};
