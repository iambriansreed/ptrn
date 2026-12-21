import { LitElement, html } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { define } from '../../utils/define';
import styles from './process-list-item.scss';

/**
 * One step of a `ptrn-process-list`: a numbered circle on the list's line, a heading and the step's text. The list sets
 * its number and heading level.
 *
 * @element ptrn-process-list-item
 * @slot - The text of the step: paragraphs, lists or links.
 */
export class PtrnProcessListItem extends LitElement {
    static properties = {
        heading: { type: String },
        number: { type: Number },
        level: { type: String },
        last: { type: Boolean },
        _hasContent: { state: true },
    };

    static styles = styles;

    /** The step's heading. */
    declare heading: string;
    /** The step's position, set by the list. */
    declare number: number;
    /** The heading element, set by the list from its `heading-level`. */
    declare level: string;
    /** Whether this is the list's last step, whose line ends at its circle. Set by the list. */
    declare last: boolean;
    declare _hasContent: boolean;

    constructor() {
        super();
        this.heading = '';
        this.number = 1;
        this.level = '3';
        this.last = false;
        this._hasContent = false;
    }

    connectedCallback() {
        super.connectedCallback();
        if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    }

    private _onSlotChange(event: Event) {
        const slot = event.target as HTMLSlotElement;
        this._hasContent = slot
            .assignedNodes()
            .some((node) => node.nodeType === Node.ELEMENT_NODE || Boolean(node.textContent?.trim()));
    }

    render() {
        const tag = unsafeStatic(['2', '3', '4', '5', '6'].includes(this.level) ? `h${this.level}` : 'p');
        return html`<div data-item ?data-last=${this.last}>
            <span aria-hidden="true" data-counter>${this.number}</span>
            ${staticHtml`<${tag} data-process-list-heading>${this.heading}</${tag}>`}
            <div data-process-list-content ?hidden=${!this._hasContent}>
                <slot @slotchange=${this._onSlotChange}></slot>
            </div>
        </div>`;
    }
}

define('ptrn-process-list-item', PtrnProcessListItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-process-list-item': PtrnProcessListItem;
    }
}
