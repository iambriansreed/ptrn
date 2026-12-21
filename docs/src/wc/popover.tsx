import '@ptrn/web/Button';
import '@ptrn/web/Popover';
import { PopoverProps } from '@ptrn/react/Popover';
import { Txt } from '@ptrn/react/Txt';
import { ComponentType, useEffect, useRef } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnPopover = 'ptrn-popover' as unknown as ComponentType<any>;
const PtrnButton = 'ptrn-button' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The trigger, as the React demo renders it: a secondary button labelled with the placement. */
const trigger = (placement: PopoverProps['placement']) => <PtrnButton label={placement ?? 'top'} variant="secondary" />;

/**
 * The React demo state rendered as the element, under the same caption as the React demo. The calls to action become
 * `action-label` and `secondary-action-label`, and `ptrn-action` calls their `onClick`.
 */
function PopoverWc({
    header,
    content,
    placement,
    disabled,
    refWidth,
    callToAction,
    secondaryCallToAction,
}: Partial<PopoverProps>) {
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return undefined;
        const listener = (event: Event) => {
            const { action } = (event as CustomEvent<{ action: 'primary' | 'secondary' }>).detail;
            (action === 'primary' ? callToAction : secondaryCallToAction)?.onClick?.();
        };
        element.addEventListener('ptrn-action', listener);
        return () => element.removeEventListener('ptrn-action', listener);
    }, [callToAction, secondaryCallToAction]);

    return (
        <>
            <Txt style={{ marginBottom: `var(--usa-spacing-1)` }}>Click for a popover</Txt>
            <PtrnPopover
                action-label={callToAction?.label || undefined}
                content={content}
                disabled={disabled ? '' : undefined}
                header={header}
                placement={placement}
                ref={ref}
                ref-width={refWidth ? '' : undefined}
                secondary-action-label={secondaryCallToAction?.label || undefined}
            >
                {trigger(placement)}
            </PtrnPopover>
        </>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function popoverToHtml({
    header,
    content,
    placement,
    disabled,
    refWidth,
    callToAction,
    secondaryCallToAction,
}: Partial<PopoverProps>) {
    const attrs = [
        header && `header="${escapeAttr(header)}"`,
        content && `content="${escapeAttr(content)}"`,
        placement && placement !== 'top' && `placement="${placement}"`,
        callToAction?.label && `action-label="${escapeAttr(callToAction.label)}"`,
        secondaryCallToAction?.label && `secondary-action-label="${escapeAttr(secondaryCallToAction.label)}"`,
        refWidth && 'ref-width',
        disabled && 'disabled',
    ].filter(Boolean);
    return `<ptrn-popover ${attrs.join(' ')}>\n<ptrn-button label="${placement ?? 'top'}" variant="secondary"></ptrn-button>\n</ptrn-popover>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-popover placement="bottom" header="Saved searches" content="Save a search to run it again later from the sidebar." action-label="Got it">
    <ptrn-button variant="secondary">Toggle popover</ptrn-button>
</ptrn-popover>

<script>
    document.querySelector('ptrn-popover').addEventListener('ptrn-action', (event) => {
        console.log('Clicked the', event.detail.action, 'action');
    });
</script>`;

export const popoverWc: WebComponentDemo = {
    tag: 'ptrn-popover',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. The first child element is the trigger; the action buttons fire `ptrn-action`.',
    Wrapper: PopoverWc,
    toHtml: popoverToHtml,
};
