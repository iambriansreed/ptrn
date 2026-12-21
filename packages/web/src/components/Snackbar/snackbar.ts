import { LitElement, html, nothing } from 'lit';
import { define } from '../../utils/define';
import { deepActiveElement, tabbables, trapTab } from '../../utils/focus';
import '../Button/button';
import styles from './snackbar.scss';

export type SnackbarCloseDetail = { reason: 'dismiss' | 'timeout' };

/**
 * A brief message about something the user did, shown over the page until it is dismissed or times out.
 *
 * With `open` the element shows its text at the bottom of the screen, in a popover in the top layer, as an alert that
 * is announced when it appears. The bar is 600px wide, or the width of the screen when that is narrower, and a text
 * that does not fit on one line wraps onto more lines. Focus stays where it was, as a status message should leave it.
 * Set `focus-trap` to move focus into the snackbar and keep Tab inside while it is open, as the React `focusTrap` does
 * (a click outside lets focus go): that interrupts the user's work, so keep it for a message that asks for a decision
 * or carries an action the user should not miss, and give it a dismiss button. The dismiss button and the `timeout`
 * fire a cancelable `ptrn-close`, then close it unless the event is cancelled. The timeout runs from opening: changing
 * other attributes while it is open does not restart it. A snackbar with no dismiss button and no timeout cannot be
 * dismissed, so give it one of the two. `sendSnackbar()` and `ptrn-snackbar-manager` show one from anywhere on the
 * page.
 *
 * How the React props carry over:
 *
 * - `open`, `text` and `timeout` become the `open`, `text` and `timeout` attributes
 * - `onClose` becomes the `ptrn-close` event
 * - `closeButton` (default true) becomes the `hide-close-button` attribute (inverted)
 * - `closeButtonLabel` becomes the `close-button-label` attribute
 * - `icon` becomes the `icon` slot
 * - `focusTrap` becomes the `focus-trap` attribute
 *
 * @fires {CustomEvent<{ reason: 'dismiss' | 'timeout' }>} ptrn-close - When the dismiss button is clicked or the
 *   timeout runs out. Cancel it to keep the snackbar open.
 * @element ptrn-snackbar
 * @slot icon - A decorative icon before the text.
 * @csspart content - The bar with the icon, the text and the dismiss button.
 */
export class PtrnSnackbar extends LitElement {
    static properties = {
        open: { type: Boolean, reflect: true },
        text: { type: String },
        timeout: { type: Number },
        hideCloseButton: { type: Boolean, attribute: 'hide-close-button' },
        closeButtonLabel: { type: String, attribute: 'close-button-label' },
        focusTrap: { type: Boolean, attribute: 'focus-trap' },
        _hasIcon: { state: true },
    };

    static styles = styles;

    /** Whether the snackbar shows. */
    declare open: boolean;
    /** The message. */
    declare text: string;
    /** Closes the snackbar after this many milliseconds. Without it, only the dismiss button closes it. */
    declare timeout: number | undefined;
    /** Leaves out the dismiss button; give the snackbar a `timeout` then. */
    declare hideCloseButton: boolean;
    /** The label of the dismiss button. */
    declare closeButtonLabel: string;
    /** Moves focus into the snackbar when it opens and keeps Tab inside until it closes. */
    declare focusTrap: boolean;
    declare _hasIcon: boolean;

    private _timer: ReturnType<typeof setTimeout> | undefined;
    /** Where focus was before the snackbar opened, to return it there. */
    private _opener: HTMLElement | null = null;
    /** Whether focus was inside the snackbar as it closed: only then is it returned to the opener. */
    private _hadFocus = false;
    /** Tab stays inside until a click outside lets focus go, as React's focus trap does. */
    private _trapping = false;

    constructor() {
        super();
        this.open = false;
        this.text = '';
        this.timeout = undefined;
        this.hideCloseButton = false;
        this.closeButtonLabel = 'Dismiss';
        this.focusTrap = false;
        this._hasIcon = false;
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        clearTimeout(this._timer);
        document.removeEventListener('mousedown', this._onDocumentMouseDown);
    }

    private get _container() {
        return this.renderRoot.querySelector<HTMLElement>('[data-ptrn="snackbar"]');
    }

    private get _content() {
        return this.renderRoot.querySelector<HTMLElement>('[data-snackbar-content]');
    }

    protected willUpdate(changed: Map<string, unknown>) {
        // Read before the render removes the content. Focus anywhere inside it (the dismiss button's own shadow root
        // included) shows here as the shadow root's active element.
        if (changed.has('open') && !this.open) this._hadFocus = !!(this.renderRoot as ShadowRoot).activeElement;
    }

    protected updated(changed: Map<string, unknown>) {
        if (changed.has('open')) {
            if (this.open) this._show();
            else this._hide();
        }
        if (changed.has('open') || changed.has('timeout')) {
            clearTimeout(this._timer);
            if (this.open && this.timeout) this._timer = setTimeout(() => this._requestClose('timeout'), this.timeout);
        }
    }

    private async _show() {
        const active = deepActiveElement();
        this._opener = active instanceof HTMLElement && active !== document.body ? active : null;
        this._container?.showPopover();
        this._trapping = this.focusTrap;
        document.addEventListener('mousedown', this._onDocumentMouseDown);
        await Promise.all(
            [...(this._content?.querySelectorAll('*') ?? [])].map(
                (element) => (element as Partial<LitElement>).updateComplete,
            ),
        );
        const content = this._content;
        if (this.open && content && this.focusTrap) (tabbables(content)[0] ?? content).focus();
    }

    private _hide() {
        document.removeEventListener('mousedown', this._onDocumentMouseDown);
        // The content is gone, so focus that was in it fell back to the body: return it to where it came from. Focus that
        // was never in it (no focus-trap, and the dismiss button not used) stays where the user left it.
        const active = deepActiveElement();
        if (this._hadFocus && (!active || active === document.body)) this._opener?.focus();
        this._opener = null;
        this._hadFocus = false;
    }

    private readonly _onDocumentMouseDown = (event: MouseEvent) => {
        if (!event.composedPath().includes(this._content as EventTarget)) this._trapping = false;
    };

    /** Asks to close; closes unless a listener cancels the event. */
    private _requestClose(reason: SnackbarCloseDetail['reason']) {
        clearTimeout(this._timer);
        const event = new CustomEvent<SnackbarCloseDetail>('ptrn-close', {
            bubbles: true,
            composed: true,
            cancelable: true,
            detail: { reason },
        });
        if (this.dispatchEvent(event)) this.open = false;
    }

    private _onKeyDown(event: KeyboardEvent) {
        if (this._trapping && this._content) trapTab(event, this._content);
    }

    render() {
        if (!this.open) return nothing;
        return html`<div aria-live="off" data-ptrn="snackbar" popover="manual">
            <div data-snackbar-content part="content" role="alert" tabindex="-1" @keydown=${this._onKeyDown}>
                <div data-snackbar-icon-text>
                    <span aria-hidden="true" data-snackbar-icon ?hidden=${!this._hasIcon}
                        ><slot
                            name="icon"
                            @slotchange=${(event: Event) =>
                                (this._hasIcon = (event.target as HTMLSlotElement).assignedNodes().length > 0)}
                        ></slot
                    ></span>
                    <span data-label>${this.text}</span>
                </div>
                ${
                    this.hideCloseButton
                        ? nothing
                        : html`<ptrn-button
                              label=${this.closeButtonLabel || 'Dismiss'}
                              variant="tertiary"
                              @click=${() => this._requestClose('dismiss')}
                          ></ptrn-button>`
                }
            </div>
        </div>`;
    }
}

define('ptrn-snackbar', PtrnSnackbar);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-snackbar': PtrnSnackbar;
    }
}
