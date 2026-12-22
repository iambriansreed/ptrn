import { LitElement, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { define } from '../../utils/define';
import { deepActiveElement, tabbables, trapTab } from '../../utils/focus';
import styles from './dialog.scss';

export type DialogCloseDetail = { reason: 'escape' | 'scrim' };

/**
 * Dialogs display important information that users need to acknowledge. They appear over the interface and may block
 * further interactions until an action is selected.
 *
 * Also known as: Tray, Drawer, Flyout, Sheet. `ptrn-modal` builds the standard header and footer on top of it.
 *
 * With `open` the element shows its content in a native `<dialog>` opened with `showModal()`: in the top layer, with
 * the rest of the page inert and its scrolling locked. Focus moves to the first control inside, passing over a close
 * button marked `data-dialog-close` (or to the dialog itself when there is no other control), Tab and Shift+Tab stay
 * inside, and closing returns focus to where it was, or to `return-focus` when the action taken in the dialog disabled
 * or removed the opener. Escape and a click on the scrim fire `ptrn-close`, then close the dialog unless the event is
 * cancelled (`preventDefault()`), so the page can keep it open or close it itself. Mark your close button so it is not
 * the first thing read out.
 *
 * The dialog needs a name. `aria-labelledby` cannot reach from the `<dialog>` in the shadow root to a heading in your
 * content, so give the element `labelledby` with the heading's id (the element copies its text), or `label`.
 *
 * How the React props carry over:
 *
 * - `open` becomes the `open` attribute; `onClose` becomes the `ptrn-close` event
 * - `placement` becomes the `placement` attribute
 * - `showScrim` (default true) becomes the `hide-scrim` attribute (inverted)
 * - `widthFull` becomes the `width-full` attribute
 * - `disableFocusTrap` becomes the `disable-focus-trap` attribute
 * - `returnFocus` becomes the `returnFocus` property (an element) or the `return-focus` attribute (a CSS selector)
 * - `container` becomes the `contained` attribute: the dialog fills the nearest positioned ancestor instead of the
 *   screen, without the top layer, and the rest of the page stays usable, as in React
 * - `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-description` become the `label`, `labelledby`,
 *   `describedby` and `description` attributes
 * - `children` becomes the default slot
 *
 * @fires {CustomEvent<{ reason: 'escape' | 'scrim' }>} ptrn-close - When Escape or a click on the scrim asks to close.
 *   Cancel it to keep the dialog open.
 * @element ptrn-dialog
 * @slot - The content.
 * @csspart dialog - The box that holds the content.
 */
export class PtrnDialog extends LitElement {
    static properties = {
        open: { type: Boolean, reflect: true },
        placement: { type: String, reflect: true },
        hideScrim: { type: Boolean, attribute: 'hide-scrim' },
        widthFull: { type: Boolean, attribute: 'width-full' },
        disableFocusTrap: { type: Boolean, attribute: 'disable-focus-trap' },
        returnFocus: { attribute: 'return-focus' },
        contained: { type: Boolean, reflect: true },
        label: { type: String },
        labelledby: { type: String },
        describedby: { type: String },
        description: { type: String },
        _name: { state: true },
        _describedBy: { state: true },
    };

    static styles = styles;

    /** Whether the dialog shows. */
    declare open: boolean;
    /** Where the dialog shows on the screen. */
    declare placement: 'bottom' | 'center' | 'left' | 'right' | 'top';
    /** Hides the scrim that dims the page behind the dialog. */
    declare hideScrim: boolean;
    /** Stretches the dialog across the full width. */
    declare widthFull: boolean;
    /** Lets Tab leave the dialog. Dialogs should hold focus, so leave it off. */
    declare disableFocusTrap: boolean;
    /**
     * Where focus goes when the dialog closes, instead of back to the opener (the element that had focus when it
     * opened): an element, or a CSS selector, which is what the `return-focus` attribute holds. A selector is looked up
     * in the document as the dialog closes; for an element inside a shadow root, set the property to the element. Use
     * it when the action taken in the dialog disables or removes the opener, such as deleting the row whose button
     * opened it. Without it, or when it names nothing that can take focus, focus goes back to the opener.
     */
    declare returnFocus: HTMLElement | string | null;
    /** Fills the nearest positioned ancestor instead of the screen, without blocking the rest of the page. */
    declare contained: boolean;
    /** The dialog's name, when it has no visible heading to point at. */
    declare label: string;
    /** The id of the heading (or ids, separated by spaces) that names the dialog, in the same document as the element. */
    declare labelledby: string;
    /** The id of the element (or ids) whose text describes the dialog. */
    declare describedby: string;
    /** A description of the dialog. */
    declare description: string;
    declare _name: string;
    declare _describedBy: string;

    /** Where focus was before the dialog opened, to return it there. */
    private _opener: HTMLElement | null = null;
    private readonly _observer = new MutationObserver(() => this._readReferences());

    constructor() {
        super();
        this.open = false;
        this.placement = 'center';
        this.hideScrim = false;
        this.widthFull = false;
        this.disableFocusTrap = false;
        this.returnFocus = null;
        this.contained = false;
        this.label = '';
        this.labelledby = '';
        this.describedby = '';
        this.description = '';
        this._name = '';
        this._describedBy = '';
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
        if (this.open) this._unlockScroll();
    }

    private get _dialog() {
        return this.renderRoot.querySelector('dialog');
    }

    private get _box() {
        return this.renderRoot.querySelector<HTMLElement>('[data-dialog-box]');
    }

    /** The text of the elements an id list points at, in the element's own tree, as aria-labelledby would read it. */
    private _textOf(ids: string) {
        const root = this.getRootNode() as Document | ShadowRoot;
        return ids
            .split(/\s+/)
            .filter(Boolean)
            .map((id) => root.getElementById(id)?.textContent?.trim() ?? '')
            .filter(Boolean)
            .join(' ');
    }

    private _readReferences() {
        this._name = this.labelledby ? this._textOf(this.labelledby) : '';
        this._describedBy = this.describedby ? this._textOf(this.describedby) : '';
    }

    protected willUpdate(changed: Map<string, unknown>) {
        if (changed.has('labelledby') || changed.has('describedby') || changed.has('open')) this._readReferences();
    }

    protected updated(changed: Map<string, unknown>) {
        if (!changed.has('open') && !changed.has('contained')) return;
        const dialog = this._dialog;
        if (!dialog) return;
        if (this.open && !dialog.open) this._show(dialog);
        else if (!this.open && dialog.open) this._hide(dialog);
        else if (this.open && changed.has('contained')) {
            dialog.close();
            this._show(dialog);
        }
    }

    private async _show(dialog: HTMLDialogElement) {
        const active = deepActiveElement();
        this._opener = active instanceof HTMLElement && active !== document.body ? active : this._opener;
        if (this.contained) dialog.show();
        else dialog.showModal();
        document.documentElement.style.overflow = 'hidden';
        // Watch the content the name and description are read from.
        this._observer.observe(this.getRootNode(), { subtree: true, childList: true, characterData: true });
        // Slotted elements render a microtask later; focus the first control once they have. A close button (marked
        // data-dialog-close) is passed over: focused on open it is read out before anything the dialog says and shows
        // its tooltip without anyone asking. It stays one Tab away, and with no other control the box itself, named by
        // the heading, takes focus.
        await Promise.all(
            [...this.querySelectorAll('*')].map((element) => (element as Partial<LitElement>).updateComplete),
        );
        if (!this.open) return;
        const box = this._box;
        // A control marked data-dialog-no-initial-focus (a destructive action) is passed over too, so Enter on open
        // cannot delete anything.
        if (box) (tabbables(box, '[data-dialog-close], [data-dialog-no-initial-focus]')[0] ?? box).focus();
    }

    private _hide(dialog: HTMLDialogElement) {
        dialog.close();
        this._observer.disconnect();
        this._unlockScroll();
        const target = this._returnTarget();
        target?.focus();
        if (!target?.matches(':focus, :focus-within')) this._opener?.focus();
        this._opener = null;
    }

    /** The `returnFocus` element, or the first element in the document its selector matches. */
    private _returnTarget(): HTMLElement | null {
        const target = this.returnFocus;
        if (target instanceof HTMLElement) return target.isConnected ? target : null;
        if (!target) return null;
        try {
            return document.querySelector<HTMLElement>(target);
        } catch {
            // Not a valid selector: focus goes back to the opener.
            return null;
        }
    }

    private _unlockScroll() {
        document.documentElement.style.overflow = '';
    }

    /** Asks to close; closes unless a listener cancels the event. */
    private _requestClose(reason: DialogCloseDetail['reason']) {
        const event = new CustomEvent<DialogCloseDetail>('ptrn-close', {
            bubbles: true,
            composed: true,
            cancelable: true,
            detail: { reason },
        });
        if (this.dispatchEvent(event)) this.open = false;
    }

    private _onCancel(event: Event) {
        // The native Escape handling would close the <dialog> behind the element's back.
        event.preventDefault();
        this._requestClose('escape');
    }

    private _onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape' && this.contained) {
            event.preventDefault();
            this._requestClose('escape');
            return;
        }
        if (!this.disableFocusTrap && this._box) trapTab(event, this._box);
    }

    render() {
        return html`<dialog
            aria-describedby=${ifDefined(this.describedby || this.description ? 'description' : undefined)}
            aria-label=${ifDefined(this.label || this._name || undefined)}
            aria-modal="true"
            data-placement=${this.placement || 'center'}
            data-ptrn="dialog"
            ?data-contained=${this.contained}
            @cancel=${this._onCancel}
            @keydown=${this._onKeyDown}
        >
            <div
                aria-hidden="true"
                data-scrim
                ?data-hidden=${this.hideScrim}
                @click=${() => this._requestClose('scrim')}
            ></div>
            <div data-dialog-box data-width-full=${this.widthFull} part="dialog" tabindex="-1">
                <slot></slot>
            </div>
            <span data-description hidden id="description"
                >${[this._describedBy, this.description].filter(Boolean).join(' ')}</span
            >
        </dialog>`;
    }
}

define('ptrn-dialog', PtrnDialog);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-dialog': PtrnDialog;
    }
}
