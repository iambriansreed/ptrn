import { LitElement, html, nothing } from 'lit';
import { define } from '../../utils/define';
import styles from './form.scss';

/** The note `required-note` shows when it has no text of its own. */
export const DEFAULT_REQUIRED_NOTE = 'Fields marked (Required) must be filled in.';

/**
 * The layout of a form, after USWDS's `usa-form`: one column 320px wide (480px with `large`), even spacing between
 * fields, room above the submit button, and an optional legend and note on required fields. It draws no fields itself:
 * put the `@ptrn/web` form controls (`ptrn-input` with a `label`, `ptrn-password` and the rest) and a `ptrn-button` of
 * `type="submit"` inside.
 *
 * Put it inside a native `<form>`. A form control belongs to the `<form>` it sits in, and a `<form>` inside this
 * element's shadow root could not hold the controls you write, so the element lays the fields out and the `<form>`
 * around it submits them.
 *
 * How the React props carry over:
 *
 * - `children` are the element's children: the fields and the submit button.
 * - `large` and `legend` become attributes of the same name. `requiredNote` becomes `required-note`: present for the
 *   default text, or set to the text that replaces it.
 * - `onSubmit`, `action`, `noValidate` and the other form attributes go on the native `<form>` around the element.
 *
 * @element ptrn-form
 * @slot - The fields and the submit button, in order.
 */
export class PtrnForm extends LitElement {
    static properties = {
        large: { type: Boolean, reflect: true },
        legend: { type: String },
        requiredNote: { type: String, attribute: 'required-note' },
    };

    static styles = styles;

    /** Widens the form from 320px to 480px, for address and name forms whose fields need the room. */
    declare large: boolean;
    /** Groups the fields under a large legend, as the USWDS form templates do ("Mailing address", "Name"). */
    declare legend: string;
    /** A note before the fields on how required fields are marked: empty for the default text, or the text itself. */
    declare requiredNote: string | null;

    constructor() {
        super();
        this.large = false;
        this.legend = '';
        this.requiredNote = null;
    }

    /**
     * The submit button sits apart from the last field. A margin from `::slotted()` loses to any page rule that sets
     * margins (a reset's `* { margin: 0 }`), so the element sets it inline, on buttons whose margin the page left
     * alone.
     */
    private _onSlotChange(event: Event) {
        for (const element of (event.target as HTMLSlotElement).assignedElements()) {
            if (element.localName !== 'ptrn-button' || !(element instanceof HTMLElement)) continue;
            if (!element.style.marginTop) element.style.marginTop = 'var(--usa-spacing-1)';
        }
    }

    render() {
        const note = this.requiredNote === null ? '' : this.requiredNote || DEFAULT_REQUIRED_NOTE;
        const body = html`${note ? html`<p data-form-note>${note}</p>` : nothing}<slot
                @slotchange=${this._onSlotChange}
            ></slot>`;
        return this.legend
            ? html`<fieldset data-body data-form-fieldset>
                  <legend data-form-legend>${this.legend}</legend>
                  ${body}
              </fieldset>`
            : html`<div data-body>${body}</div>`;
    }
}

define('ptrn-form', PtrnForm);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-form': PtrnForm;
    }
}
