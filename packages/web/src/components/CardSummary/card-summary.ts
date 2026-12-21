import { LitElement } from 'lit';
import { html, unsafeStatic } from 'lit/static-html.js';
import { define } from '../../utils/define';
import styles from './card-summary.scss';

const LEVELS = new Set([2, 3, 4, 5, 6]);

/**
 * A tinted box at the top of a page that sums up what the page says: the deadline, who qualifies, the three things to
 * do next. Someone who reads only the box should leave with the essentials.
 *
 * How the React props carry over:
 *
 * - `heading` becomes the `heading` attribute.
 * - `headingLevel` becomes the `heading-level` attribute (2 by default).
 * - `children` becomes the default slot. Top-level lists are indented and bulleted; the content otherwise keeps the
 *   page's own styles, links included, because it stays in the page.
 * - `id` and other props apply to the element itself.
 *
 * @element ptrn-card-summary
 * @slot - The summary: a sentence, a list, or links.
 */
export class PtrnCardSummary extends LitElement {
    static properties = {
        heading: { type: String },
        headingLevel: { type: Number, attribute: 'heading-level' },
    };

    static styles = styles;

    /** The title of the summary, such as "Key information". */
    declare heading: string;
    /** The heading level of the title. */
    declare headingLevel: number;

    constructor() {
        super();
        this.heading = '';
        this.headingLevel = 2;
    }

    render() {
        const tag = unsafeStatic(`h${LEVELS.has(this.headingLevel) ? this.headingLevel : 2}`);
        return html`<div aria-labelledby="heading" part="summary" role="region">
            <${tag} id="heading" part="heading">${this.heading}</${tag}>
            <div part="body"><slot></slot></div>
        </div>`;
    }
}

define('ptrn-card-summary', PtrnCardSummary);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-card-summary': PtrnCardSummary;
    }
}
