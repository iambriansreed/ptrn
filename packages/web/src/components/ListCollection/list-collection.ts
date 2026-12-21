import { LitElement, html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { define } from '../../utils/define';
import './list-collection-item';
import styles from './list-collection.scss';

type Item = {
    heading: string;
    href?: string;
    description?: string;
    date?: string;
    meta: string[];
    tags: string[];
    isNew: boolean;
    metaIcon?: string;
    thumbnailSrc?: string;
    thumbnailAlt?: string;
};

const LEVELS = new Set([2, 3, 4, 5, 6]);
const TEXT_DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const DAY = new Intl.DateTimeFormat('en-US', { day: 'numeric', timeZone: 'UTC' });

/** An svg's markup, hidden from assistive technology like the React icons. */
const iconMarkup = (svg: Element | null) => svg?.outerHTML.replace('<svg', '<svg aria-hidden="true"');

const split = (value: string | null) =>
    (value ?? '')
        .split('|')
        .map((part) => part.trim())
        .filter(Boolean);

/** The date as a Date, or null when it doesn't parse. Dates are read and shown in UTC, as in React. */
function parseDate(value?: string) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * A list of related items, such as articles, events or reports, each with a heading and the facts that help someone
 * pick one: a date, an author, a sentence, tags and an optional thumbnail.
 *
 * How the React props carry over:
 *
 * - `items` becomes `ptrn-list-collection-item` child elements with `heading`, `href`, `description`, `date`,
 *   `thumbnail-src` and `thumbnail-alt`; `meta` and `tags` are `|`-separated attributes; `isNew` is the `is-new`
 *   boolean attribute; `metaIcon` is an `svg` inside the item.
 * - `condensed` becomes the `condensed` boolean attribute; `dateStyle` and `headingLevel` become `date-style` and
 *   `heading-level`.
 *
 * @element ptrn-list-collection
 * @slot - `ptrn-list-collection-item` elements, first item first.
 */
export class PtrnListCollection extends LitElement {
    static properties = {
        condensed: { type: Boolean, reflect: true },
        dateStyle: { type: String, reflect: true, attribute: 'date-style' },
        headingLevel: { type: Number, attribute: 'heading-level' },
        _items: { state: true },
    };

    static styles = styles;

    /** Shows only each item's heading, date and meta. */
    declare condensed: boolean;
    /** `calendar` draws the date as a month and day block beside the item. */
    declare dateStyle: 'calendar' | 'text';
    /** The heading level of each item's title. */
    declare headingLevel: number;
    declare _items: Item[];

    private readonly _observer = new MutationObserver(() => this._read());

    constructor() {
        super();
        this.condensed = false;
        this.dateStyle = 'text';
        this.headingLevel = 3;
        this._items = [];
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, { subtree: true, childList: true, attributes: true });
        this._read();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _read() {
        this._items = [...this.querySelectorAll(':scope > ptrn-list-collection-item')].map((item) => ({
            heading: item.getAttribute('heading') ?? '',
            href: item.getAttribute('href') ?? undefined,
            description: item.getAttribute('description') ?? undefined,
            date: item.getAttribute('date') ?? undefined,
            meta: split(item.getAttribute('meta')),
            tags: split(item.getAttribute('tags')),
            isNew: item.hasAttribute('is-new'),
            metaIcon: iconMarkup(item.querySelector(':scope > svg')),
            thumbnailSrc: item.getAttribute('thumbnail-src') ?? undefined,
            thumbnailAlt: item.getAttribute('thumbnail-alt') ?? undefined,
        }));
    }

    private _renderItem(item: Item) {
        const heading = unsafeStatic(`h${LEVELS.has(this.headingLevel) ? this.headingLevel : 3}`);
        const date = parseDate(item.date);
        const calendar = this.dateStyle === 'calendar' && date;
        const thumbnail = !this.condensed && !calendar && item.thumbnailSrc;
        const meta = [
            ...(!calendar && date ? [html`<time datetime=${item.date!}>${TEXT_DATE.format(date)}</time>`] : []),
            ...item.meta.map((entry, i) =>
                i === 0 && item.metaIcon
                    ? html`<span aria-hidden="true" data-meta-icon>${unsafeSVG(item.metaIcon)}</span>${entry}`
                    : entry,
            ),
        ];
        const tags = [...(item.isNew ? ['New'] : []), ...item.tags];

        return html`<li data-item>
            ${
                thumbnail
                    ? html`<img
                          alt=${item.thumbnailAlt ?? ''}
                          data-thumbnail
                          loading="lazy"
                          src=${item.thumbnailSrc!}
                      />`
                    : nothing
            }
            ${
                calendar
                    ? html`<time data-calendar datetime=${item.date!}
                          ><span data-month>${MONTH.format(date)}</span><span data-day>${DAY.format(date)}</span></time
                      >`
                    : nothing
            }
            <div data-body>
                ${staticHtml`<${heading} data-heading>${item.href ? html`<a href=${item.href}>${item.heading}</a>` : item.heading}</${heading}>`}
                ${!this.condensed && item.description ? html`<p data-description>${item.description}</p>` : nothing}
                ${
                    meta.length
                        ? html`<ul aria-label="More information" data-meta>
                              ${meta.map((entry) => html`<li>${entry}</li>`)}
                          </ul>`
                        : nothing
                }
                ${
                    !this.condensed && tags.length
                        ? html`<ul aria-label="Topics" data-tags>
                              ${tags.map((tag, i) => html`<li ?data-new=${item.isNew && i === 0}>${tag}</li>`)}
                          </ul>`
                        : nothing
                }
            </div>
        </li>`;
    }

    render() {
        return html`<ul part="list">
            ${this._items.map((item) => this._renderItem(item))}
        </ul>`;
    }
}

define('ptrn-list-collection', PtrnListCollection);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-list-collection': PtrnListCollection;
    }
}
