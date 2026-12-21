import { LitElement } from 'lit';
import { define } from '../../utils/define';
import styles from './prose.scss';

/** The roots that already hold the prose sheet. */
const adopted = new WeakSet<Document | ShadowRoot>();

/**
 * Gives plain HTML the USWDS type scale, spacing and reading measure: headings, paragraphs, lists, quotes, rules and
 * tables. Wrap the body of an article, a policy or a help page in it, or the HTML a CMS or Markdown renderer hands
 * you.
 *
 * Only its direct children are styled, as USWDS's usa-prose does, so ptrn elements placed inside keep their own look.
 * The element has no shadow root: the content stays in the page, where the prose rules (`[data-prose] > h2` and the
 * rest, from `@ptrn/styles/prose.css`) reach it. It sets `data-prose` (and `data-ptrn="prose"`, as React does) on
 * itself and adds that stylesheet to the page once. A page that loads `prose.css` itself can put `data-prose` on any
 * element instead.
 *
 * How the React props carry over:
 *
 * - `children` are the element's children.
 * - `as` has no counterpart: give the element `role="article"` for a standalone piece, or wrap it in `<article>`.
 *
 * @element ptrn-prose
 * @slot - The long-form content: headings, paragraphs, lists, quotes, tables.
 */
export class PtrnProse extends LitElement {
    createRenderRoot() {
        // No shadow root: the prose rules select the element's direct children, which must stay in the page.
        return this;
    }

    connectedCallback() {
        super.connectedCallback();
        // The attributes React's Prose renders: data-prose for the prose rules, data-ptrn so a page's own prose rules
        // can tell this content from its own, as the docs do.
        this.setAttribute('data-prose', '');
        this.setAttribute('data-ptrn', 'prose');
        const root = this.getRootNode() as Document | ShadowRoot;
        if (!adopted.has(root) && 'adoptedStyleSheets' in root && styles.styleSheet) {
            root.adoptedStyleSheets = [...root.adoptedStyleSheets, styles.styleSheet];
            adopted.add(root);
        }
    }
}

define('ptrn-prose', PtrnProse);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-prose': PtrnProse;
    }
}
