import '@ptrn/web/Button';
import '@ptrn/web/Dialog';
import closeIcon from '@ptrn/icons/Close.svg?raw';
import { DialogProps } from '@ptrn/react/Dialog';
import { ComponentType, useEffect, useRef } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { updateComponentContext } from 'src/components/ComponentProvider';
import { attrs, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnButton = 'ptrn-button' as unknown as ComponentType<any>;
const PtrnDialog = 'ptrn-dialog' as unknown as ComponentType<any>;

const CLOSE_ICON = closeIcon.trim().replace('<svg', '<svg slot="icon"');
const TITLE_ID = 'exampleId-title';

/** The heading row of the React example (a Flex), as inline styles. */
const HEADER_STYLE =
    'display: flex; align-items: center; justify-content: space-between; width: 100%; margin-bottom: var(--usa-spacing-2)';

type DemoProps = Partial<DialogProps>;

/** The attributes of `ptrn-dialog` for the demo state. */
const dialogAttributes = ({ open, placement, showScrim = true, widthFull, disableFocusTrap }: DemoProps) => ({
    labelledby: TITLE_ID,
    open: !!open,
    placement: placement && placement !== 'center' ? placement : undefined,
    'hide-scrim': showScrim === false,
    'width-full': !!widthFull,
    'disable-focus-trap': !!disableFocusTrap,
});

/**
 * The React example (an "Open dialog" button and a dialog with a heading, a close button and a line of text) rendered
 * with the elements. The buttons and `ptrn-close` drive the demo's `open`, as `onClose` does in React.
 */
function DialogWc(props: DemoProps) {
    const ref = useRef<HTMLDivElement>(null);
    const attributes = dialogAttributes(props);

    useEffect(() => {
        const root = ref.current;
        if (!root) return undefined;
        const close = () => updateComponentContext({ open: false });
        const onClick = (event: Event) => {
            const button = (event.target as Element).closest?.('ptrn-button');
            if (button?.hasAttribute('data-open')) updateComponentContext({ open: true });
            if (button?.hasAttribute('data-dialog-close')) close();
        };
        const onClose = (event: Event) => {
            event.preventDefault();
            close();
        };
        root.addEventListener('click', onClick);
        root.addEventListener('ptrn-close', onClose);
        return () => {
            root.removeEventListener('click', onClick);
            root.removeEventListener('ptrn-close', onClose);
        };
    }, []);

    return (
        <div ref={ref} style={{ display: 'contents' }}>
            <PtrnButton data-open label="Open dialog" />
            <PtrnDialog
                disable-focus-trap={flag(attributes['disable-focus-trap'])}
                hide-scrim={flag(attributes['hide-scrim'])}
                labelledby={TITLE_ID}
                open={flag(attributes.open)}
                placement={attributes.placement}
                width-full={flag(attributes['width-full'])}
            >
                <div style={{ padding: 'var(--usa-spacing-2)' }}>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            marginBottom: 'var(--usa-spacing-2)',
                        }}
                    >
                        <h4 id={TITLE_ID}>Dialog</h4>
                        <PtrnButton
                            dangerouslySetInnerHTML={{ __html: CLOSE_ICON }}
                            data-dialog-close
                            icon-only
                            label="Close dialog"
                            variant="tertiary"
                        />
                    </div>
                    <p>This dialog uses the {props.placement} placement.</p>
                </div>
            </PtrnDialog>
        </div>
    );
}

/** The markup a Web Component user writes for the current demo state; the buttons open and close it. */
function dialogToHtml(props: Record<string, unknown>) {
    const demo = props as DemoProps;
    return `<ptrn-button label="Open dialog" onclick="document.getElementById('example-dialog').open = true"></ptrn-button>
<ptrn-dialog id="example-dialog"${attrs(dialogAttributes(demo))}>
    <div style="padding: var(--usa-spacing-2)">
        <div style="${HEADER_STYLE}">
            <h4 id="${TITLE_ID}">Dialog</h4>
            <ptrn-button data-dialog-close icon-only label="Close dialog" variant="tertiary" onclick="this.closest('ptrn-dialog').open = false">${CLOSE_ICON}</ptrn-button>
        </div>
        <p>This dialog uses the ${demo.placement ?? 'center'} placement.</p>
    </div>
</ptrn-dialog>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-button label="Open dialog" onclick="document.getElementById('usage-dialog').open = true"></ptrn-button>
<ptrn-dialog id="usage-dialog" labelledby="usage-dialog-title">
    <div style="padding: var(--usa-spacing-2)">
        <h1 id="usage-dialog-title">Dialog title</h1>
        <p>This is the content of the dialog.</p>
        <ptrn-button label="Cancel" variant="secondary" onclick="this.closest('ptrn-dialog').open = false"></ptrn-button>
    </div>
</ptrn-dialog>`;

export const dialogWc: WebComponentDemo = {
    tag: 'ptrn-dialog',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Set `open` to show the dialog; Escape and the scrim fire `ptrn-close` and close it unless you cancel the event. Name it with `labelledby` (the id of its heading) or `label`.',
    Wrapper: DialogWc,
    toHtml: dialogToHtml,
};
