import { LitElement, html, nothing } from 'lit';
import '../Button/button';
import type { ButtonSize } from '../Button/button';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import styles from './empty-state.scss';

/**
 * A design pattern component that indicates to users that the system has no content to display.
 *
 * How the React props carry over:
 *
 * - `children` (the illustration) becomes the default slot.
 * - `header` and `body` become attributes of the same name; `bodyAlign` becomes the `body-align` attribute.
 * - `callToAction` becomes the `action-label` and `action-size` attributes, which show a primary ptrn-button, and the
 *   `ptrn-action` event it fires.
 *
 * @fires {CustomEvent<null>} ptrn-action - The call-to-action button was activated.
 * @element ptrn-empty-state
 * @slot - The illustration or icon above the text. Decorative: give an image an empty alt.
 * @csspart text - The header and body.
 */
export class PtrnEmptyState extends LitElement {
    static properties = {
        header: { type: String },
        body: { type: String },
        bodyAlign: { type: String, attribute: 'body-align', reflect: true },
        actionLabel: { type: String, attribute: 'action-label' },
        actionSize: { type: String, attribute: 'action-size' },
    };

    static styles = styles;

    /** The header, styled as a small heading (not a heading element, so the page outline does not change). */
    declare header: string;
    /** The body text. */
    declare body: string;
    /** The text alignment of the header and body. */
    declare bodyAlign: 'center' | 'left';
    /** The label of the call-to-action button, which fires `ptrn-action`. Without it there is no button. */
    declare actionLabel: string;
    /** The size of the call-to-action button. */
    declare actionSize: ButtonSize;

    constructor() {
        super();
        this.header = '';
        this.body = '';
        this.bodyAlign = 'center';
        this.actionLabel = '';
        this.actionSize = 'medium';
    }

    render() {
        return html`<div data-ptrn="empty-state">
            <slot></slot>
            <div data-body-align=${this.bodyAlign === 'left' ? 'left' : 'center'} data-text part="text">
                ${this.header ? html`<span data-header>${this.header}</span>` : nothing}
                ${this.body ? html`<span data-body>${this.body}</span>` : nothing}
            </div>
            ${
                this.actionLabel
                    ? html`<ptrn-button
                          label=${this.actionLabel}
                          size=${this.actionSize || 'medium'}
                          variant="primary"
                          @click=${() => emit(this, 'ptrn-action', null)}
                      ></ptrn-button>`
                    : nothing
            }
        </div>`;
    }
}

define('ptrn-empty-state', PtrnEmptyState);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-empty-state': PtrnEmptyState;
    }
}
