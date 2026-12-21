import { LitElement, html, nothing } from 'lit';
import { define } from '../../utils/define';
import styles from './card.scss';

/**
 * Cards are often rectangular and contain various content, such as text, images, icons, multimedia, and interactive
 * elements.
 *
 * They are similar in size and shape to playing cards and are intended to encourage users to click or tap to view more
 * details.
 *
 * With a heading, media or footer slot filled the card follows the USWDS card (`usa-card`): header, media, body and
 * footer, the media above or beside the content. With only default content it stays a plain surface.
 *
 * How the React props carry over:
 *
 * | React                   | Web Component                                  | Note                                                    |
 * | ----------------------- | ---------------------------------------------- | ------------------------------------------------------- |
 * | `children`              | the default slot                               | The body when another part is filled.                   |
 * | `variant`               | `variant` attribute                            |                                                         |
 * | `heading`               | `slot="heading"`                               | Slot the heading element itself, at the level you need. |
 * | `headingLevel`          | none                                           | The slotted element is the heading.                     |
 * | `media`                 | `slot="media"`                                 | An `img`, `picture` or `video`.                         |
 * | `mediaEdge`             | `media-edge` attribute                         | `flush` (default), `inset` or `exdent`.                 |
 * | `headerFirst`           | `header-first` attribute                       |                                                         |
 * | `layout`                | `layout` attribute                             | `stacked` (default) or `flag`.                          |
 * | `mediaRight`            | `media-right` attribute                        | With `layout="flag"`.                                   |
 * | `footer`                | `slot="footer"`                                |                                                         |
 * | other props, `innerRef` | attributes on, and a reference to, the element | The element is the card.                                |
 *
 * @element ptrn-card
 * @slot - The content of the card: its body when another part is filled.
 * @slot heading - The heading element, such as an `h3`.
 * @slot media - An image or other media.
 * @slot footer - Actions or links at the foot of the card.
 */
export class PtrnCard extends LitElement {
    static properties = {
        variant: { type: String, reflect: true },
        mediaEdge: { type: String, attribute: 'media-edge', reflect: true },
        headerFirst: { type: Boolean, attribute: 'header-first', reflect: true },
        layout: { type: String, reflect: true },
        mediaRight: { type: Boolean, attribute: 'media-right', reflect: true },
        _parts: { state: true },
    };

    static styles = styles;

    /** How the card's edge appears: a shadow (`elevated`) or a border (`outlined`). */
    declare variant: 'elevated' | 'outlined';
    /** How the media meets the card's edge: `flush`, `inset` from it, or `exdent` over the border. */
    declare mediaEdge: 'exdent' | 'flush' | 'inset';
    /** Shows the header above the media. */
    declare headerFirst: boolean;
    /** `stacked` puts the media above the content; `flag` beside it from 640px up. */
    declare layout: 'flag' | 'stacked';
    /** In the flag layout, puts the media on the right. */
    declare mediaRight: boolean;
    /** Which named slots have content. */
    declare _parts: { heading: boolean; media: boolean; footer: boolean; body: boolean };

    private readonly _observer = new MutationObserver(() => this._readParts());

    constructor() {
        super();
        this.variant = 'elevated';
        this.mediaEdge = 'flush';
        this.headerFirst = false;
        this.layout = 'stacked';
        this.mediaRight = false;
        this._parts = { heading: false, media: false, footer: false, body: true };
    }

    connectedCallback() {
        super.connectedCallback();
        this._readParts();
        this._observer.observe(this, { childList: true, attributes: true, attributeFilter: ['slot'], subtree: true });
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _readParts() {
        const children = [...this.childNodes];
        const named = (name: string) =>
            children.some((node) => node instanceof Element && node.getAttribute('slot') === name);
        const body = children.some((node) =>
            node instanceof Element ? !node.hasAttribute('slot') : Boolean(node.textContent?.trim()),
        );
        const parts = { heading: named('heading'), media: named('media'), footer: named('footer'), body };
        if (JSON.stringify(parts) !== JSON.stringify(this._parts)) this._parts = parts;
    }

    /**
     * Marks the body's first and last elements, as React's `> :first-child` and `> :last-child` find them, so their
     * outer margins can be dropped. `::slotted(:first-child)` cannot do it: the heading and media are earlier
     * children.
     */
    private _onBodySlotChange(event: Event) {
        const elements = (event.target as HTMLSlotElement).assignedElements();
        for (const element of this.querySelectorAll(':scope > [data-card-first], :scope > [data-card-last]')) {
            element.removeAttribute('data-card-first');
            element.removeAttribute('data-card-last');
        }
        elements[0]?.setAttribute('data-card-first', '');
        elements.at(-1)?.setAttribute('data-card-last', '');
    }

    render() {
        const { heading, media, footer, body } = this._parts;
        if (!heading && !media && !footer) return html`<slot></slot>`;

        return html`<div data-structured>
            ${heading ? html`<div data-card-header><slot name="heading"></slot></div>` : nothing}
            ${
                media
                    ? html`<div data-card-media=${this.mediaEdge}>
                          <div data-card-img><slot name="media"></slot></div>
                      </div>`
                    : nothing
            }
            ${body ? html`<div data-card-body><slot @slotchange=${this._onBodySlotChange}></slot></div>` : nothing}
            ${footer ? html`<div data-card-footer><slot name="footer"></slot></div>` : nothing}
        </div>`;
    }
}

define('ptrn-card', PtrnCard);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-card': PtrnCard;
    }
}
