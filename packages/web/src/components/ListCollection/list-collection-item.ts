import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One item of a `ptrn-list-collection`. It renders nothing itself: the collection reads its attributes and draws the
 * items in its own list.
 *
 * `meta` and `tags` take several values separated by `|`, since the values themselves can hold commas. An `svg` inside
 * the item is the icon before its first meta entry.
 *
 * @element ptrn-list-collection-item
 */
export class PtrnListCollectionItem extends LitElement {
    static properties = {
        heading: { type: String, reflect: true },
        href: { type: String, reflect: true },
        description: { type: String, reflect: true },
        date: { type: String, reflect: true },
        meta: { type: String, reflect: true },
        tags: { type: String, reflect: true },
        isNew: { type: Boolean, reflect: true, attribute: 'is-new' },
        thumbnailSrc: { type: String, reflect: true, attribute: 'thumbnail-src' },
        thumbnailAlt: { type: String, reflect: true, attribute: 'thumbnail-alt' },
    };

    /** The title of the item. */
    declare heading: string;
    /** Where the heading links to. */
    declare href: string | undefined;
    /** A sentence or two about the item. */
    declare description: string | undefined;
    /** The item's date, as an ISO date (`2026-09-30`). */
    declare date: string | undefined;
    /** Short facts beside the date, separated by `|`. */
    declare meta: string | undefined;
    /** Topics shown as tags, separated by `|`. */
    declare tags: string | undefined;
    /** Puts a "New" tag first among the topics. */
    declare isNew: boolean;
    /** The URL of a thumbnail image, shown left of the text at its own proportions. */
    declare thumbnailSrc: string | undefined;
    /** The alternative text of the thumbnail; empty by default. */
    declare thumbnailAlt: string | undefined;

    constructor() {
        super();
        this.heading = '';
        this.isNew = false;
    }

    createRenderRoot() {
        // Nothing to render, and no shadow root: the item is data for its collection and hidden by it.
        return this;
    }
}

define('ptrn-list-collection-item', PtrnListCollectionItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-list-collection-item': PtrnListCollectionItem;
    }
}
