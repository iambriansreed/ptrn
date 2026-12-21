import '@ptrn/web/Button';
import { SnackbarProps } from '@ptrn/react/Snackbar';
import { clearSnackbar, sendSnackbar } from '@ptrn/web/Snackbar';
import { ComponentType, useEffect, useRef } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { updateComponentContext } from 'src/components/ComponentProvider';
import { attrs, flag, iconHtml, slotted } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnButton = 'ptrn-button' as unknown as ComponentType<any>;
const PtrnSnackbar = 'ptrn-snackbar' as unknown as ComponentType<any>;
const PtrnSnackbarManager = 'ptrn-snackbar-manager' as unknown as ComponentType<any>;

type DemoProps = Partial<SnackbarProps>;

/** The attributes of `ptrn-snackbar` for the demo state. */
const snackbarAttributes = ({ open, text, timeout, closeButton = true, closeButtonLabel, focusTrap }: DemoProps) => ({
    open: !!open,
    text,
    timeout: timeout || undefined,
    'hide-close-button': closeButton === false,
    'close-button-label': closeButtonLabel && closeButtonLabel !== 'Dismiss' ? closeButtonLabel : undefined,
    'focus-trap': !!focusTrap,
});

/**
 * The React example rendered with the elements: the inline snackbar, driven by the demo's `open`, and the buttons that
 * launch one through `sendSnackbar()` and the page's `ptrn-snackbar-manager`, and clear it.
 */
function SnackbarWc(props: DemoProps) {
    const ref = useRef<HTMLDivElement>(null);
    const latest = useRef(props);
    latest.current = props;
    const attributes = snackbarAttributes(props);

    useEffect(() => {
        const root = ref.current;
        if (!root) return undefined;
        const onClick = async (event: Event) => {
            const button = (event.target as Element).closest?.('ptrn-button');
            if (button?.hasAttribute('data-inline')) updateComponentContext({ open: true });
            if (button?.hasAttribute('data-clear')) clearSnackbar();
            if (button?.hasAttribute('data-managed')) {
                const current = latest.current;
                sendSnackbar({
                    text: `Managed: ${current.text}`,
                    timeout: current.timeout,
                    closeButton: current.closeButton,
                    closeButtonLabel: current.closeButtonLabel,
                    focusTrap: current.focusTrap,
                    icon: (await iconHtml(current.icon, '')) || undefined,
                });
            }
        };
        const onClose = (event: Event) => {
            if ((event.target as Element).parentElement?.localName === 'ptrn-snackbar-manager') return;
            event.preventDefault();
            updateComponentContext({ open: false });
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
            <PtrnSnackbar
                close-button-label={attributes['close-button-label']}
                focus-trap={flag(attributes['focus-trap'])}
                hide-close-button={flag(attributes['hide-close-button'])}
                open={flag(attributes.open)}
                text={attributes.text}
                timeout={attributes.timeout}
            >
                {slotted(props.icon)}
            </PtrnSnackbar>
            <PtrnButton data-inline label="Launch inline snackbar" size="medium" />
            <br />
            <PtrnButton data-managed label="Launch managed snackbar" />
            <br />
            <PtrnButton data-clear label="Clear managed snackbar" />
            <PtrnSnackbarManager />
        </div>
    );
}

/** The markup a Web Component user writes for the current demo state. */
async function snackbarToHtml(props: Record<string, unknown>) {
    const demo = props as DemoProps;
    const icon = await iconHtml(demo.icon);
    return `<ptrn-snackbar${attrs(snackbarAttributes(demo))}>${icon ? `\n${icon}\n` : ''}</ptrn-snackbar>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-button label="Save" onclick="document.getElementById('usage-snackbar').open = true"></ptrn-button>
<ptrn-snackbar id="usage-snackbar" text="Your changes are saved" timeout="5000"></ptrn-snackbar>

<!--
    Or, from script: put one <ptrn-snackbar-manager> on the page and call
    sendSnackbar('Your changes are saved') and clearSnackbar() from @ptrn/web/Snackbar.
-->`;

export const snackbarWc: WebComponentDemo = {
    tag: 'ptrn-snackbar',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Set `open` to show the snackbar; the dismiss button and the `timeout` fire `ptrn-close` and close it unless you cancel the event. From script, put a `ptrn-snackbar-manager` on the page and call `sendSnackbar()` and `clearSnackbar()`.',
    Wrapper: SnackbarWc,
    toHtml: snackbarToHtml,
};
