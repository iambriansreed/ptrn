import { LitElement, html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { define } from '../../utils/define';
import './snackbar';
import type { PtrnSnackbar } from './snackbar';

const SEND_EVENT = 'ptrn-snackbar-send';
const CLEAR_EVENT = 'ptrn-snackbar-clear';

/** What `sendSnackbar` takes: the snackbar's settings, with `icon` as `<svg>` markup. */
export type SendSnackbarOptions = {
    text: string;
    timeout?: number;
    closeButton?: boolean;
    closeButtonLabel?: string;
    /** Moves focus into the snackbar and keeps it there until it closes. Off by default. */
    focusTrap?: boolean;
    /** The `<svg>` markup of a decorative icon. */
    icon?: string;
    /** Called when the snackbar closes. */
    onClose?: () => void;
};

/**
 * Shows a snackbar through the page's `ptrn-snackbar-manager`, replacing any it shows. A string is the text, with the
 * manager's default timeout.
 */
export function sendSnackbar(options: SendSnackbarOptions | string) {
    document.dispatchEvent(new CustomEvent(SEND_EVENT, { detail: options }));
}

/** Removes the snackbar the page's `ptrn-snackbar-manager` shows. */
export function clearSnackbar() {
    document.dispatchEvent(new CustomEvent(CLEAR_EVENT));
}

/**
 * Shows the snackbars `sendSnackbar()` asks for, one at a time, as React's SnackbarManager does. Put one on the page.
 *
 * How the React props carry over:
 *
 * - `defaultTimeout` becomes the `default-timeout` attribute
 * - `sendSnackbar` and `clearSnackbar` become the functions of the same names, exported by `@ptrn/web/Snackbar`
 *
 * @element ptrn-snackbar-manager
 */
export class PtrnSnackbarManager extends LitElement {
    static properties = {
        defaultTimeout: { type: Number, attribute: 'default-timeout' },
        _current: { state: true },
    };

    /** The timeout of a snackbar sent as a plain string, in milliseconds. */
    declare defaultTimeout: number;
    declare _current: SendSnackbarOptions | undefined;

    constructor() {
        super();
        this.defaultTimeout = 5000;
        this._current = undefined;
    }

    connectedCallback() {
        super.connectedCallback();
        document.addEventListener(SEND_EVENT, this._onSend);
        document.addEventListener(CLEAR_EVENT, this._onClear);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        document.removeEventListener(SEND_EVENT, this._onSend);
        document.removeEventListener(CLEAR_EVENT, this._onClear);
    }

    private readonly _onSend = (event: Event) => {
        const detail = (event as CustomEvent<SendSnackbarOptions | string>).detail;
        if (!detail) {
            this._current = undefined;
            return;
        }
        // A new message replaces the one showing: close it first so the new one opens (and is announced) afresh.
        this._current = undefined;
        this.updateComplete.then(() => {
            this._current = typeof detail === 'string' ? { text: detail, timeout: this.defaultTimeout } : detail;
        });
    };

    private readonly _onClear = () => {
        this._current = undefined;
    };

    private _onClose(event: Event) {
        if ((event.target as PtrnSnackbar).localName !== 'ptrn-snackbar') return;
        const current = this._current;
        this._current = undefined;
        current?.onClose?.();
    }

    render() {
        const current = this._current;
        if (!current) return nothing;
        return html`<ptrn-snackbar
            close-button-label=${current.closeButtonLabel ?? 'Dismiss'}
            open
            text=${current.text}
            timeout=${current.timeout ?? nothing}
            ?focus-trap=${!!current.focusTrap}
            ?hide-close-button=${current.closeButton === false}
            @ptrn-close=${this._onClose}
            >${current.icon ? unsafeSVG(current.icon.replace('<svg', '<svg slot="icon"')) : nothing}</ptrn-snackbar
        >`;
    }
}

define('ptrn-snackbar-manager', PtrnSnackbarManager);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-snackbar-manager': PtrnSnackbarManager;
    }
}
