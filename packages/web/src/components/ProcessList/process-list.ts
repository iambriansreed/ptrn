import { LitElement, html } from 'lit';
import { define } from '../../utils/define';
import styles from './process-list.scss';
import type { PtrnProcessListItem } from './process-list-item';

/**
 * A numbered list of the steps of a process, each with a heading and as much text as it needs, joined by a line. It
 * explains a process before the user starts it; it does not track progress.
 *
 * Follows the USWDS process list (`usa-process-list`). The element is the list (`role="list"`) and each
 * `ptrn-process-list-item` child is a step: its `heading` attribute is the heading and its content the text.
 *
 * How the React props carry over:
 *
 * | React             | Web Component                     | Note                          |
 * | ----------------- | --------------------------------- | ----------------------------- |
 * | `items[]`         | child `<ptrn-process-list-item>`s | One per step, in order.       |
 * | `items[].heading` | `heading` attribute on the item   |                               |
 * | `items[].content` | the item's content                | Paragraphs, lists or links.   |
 * | `headingLevel`    | `heading-level` attribute         | 2 to 6, or `p`; 3 by default. |
 * | `size`            | `size` attribute                  | `default` or `large`.         |
 *
 * @element ptrn-process-list
 * @slot - The `ptrn-process-list-item` elements.
 */
export class PtrnProcessList extends LitElement {
    static properties = {
        headingLevel: { type: String, attribute: 'heading-level' },
        size: { type: String, reflect: true },
    };

    static styles = styles;

    /** The element of each step's heading: 2 to 6, or `p` for a heading's look with no heading element. */
    declare headingLevel: string;
    /** `large` sets bigger headings and larger, lighter text. */
    declare size: 'default' | 'large';

    constructor() {
        super();
        this.headingLevel = '3';
        this.size = 'default';
    }

    connectedCallback() {
        super.connectedCallback();
        if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
    }

    updated() {
        this._numberItems();
    }

    /**
     * Gives each item its number, heading level and whether it is last; a list position can't reach across shadow roots
     * as a counter.
     */
    private _numberItems() {
        const items = [...this.children].filter(
            (child) => child.localName === 'ptrn-process-list-item',
        ) as PtrnProcessListItem[];
        items.forEach((item, index) => {
            item.number = index + 1;
            item.level = this.headingLevel;
            item.last = index === items.length - 1;
        });
    }

    render() {
        return html`<div data-list><slot @slotchange=${() => this._numberItems()}></slot></div>`;
    }
}

define('ptrn-process-list', PtrnProcessList);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-process-list': PtrnProcessList;
    }
}
