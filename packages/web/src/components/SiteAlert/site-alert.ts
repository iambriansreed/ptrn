import errorFill from '@ptrn/icons/Error.svg';
import infoFill from '@ptrn/icons/Info.svg';
import { LitElement, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { define } from '../../utils/define';
import styles from './site-alert.scss';

/** 'info' is the same as 'informational'. */
export type SiteAlertVariant = 'emergency' | 'info' | 'informational';

/**
 * A full-width strip at the very top of the page, above the header, for news that applies to the whole site. It is the
 * USWDS site alert: informational or emergency, standard or slim, with or without a header or icon.
 *
 * How the React props carry over:
 *
 * - `variant`, `header`, `body`, `slim` and `label` become attributes of the same name. `noIcon` becomes `no-icon`,
 *   `headingLevel` becomes `heading-level`, and `role` becomes `alert-role` (a `role` on the element itself would give
 *   the host a role too).
 * - `children` becomes the default slot, which takes the place of `body`: text with links, or a list.
 *
 * @element ptrn-site-alert
 * @slot - The message. Content here takes the place of `body`.
 */
export class PtrnSiteAlert extends LitElement {
    static properties = {
        variant: { type: String, reflect: true },
        header: { type: String },
        body: { type: String },
        headingLevel: { type: Number, attribute: 'heading-level' },
        slim: { type: Boolean, reflect: true },
        noIcon: { type: Boolean, reflect: true, attribute: 'no-icon' },
        label: { type: String },
        alertRole: { type: String, attribute: 'alert-role' },
        _hasContent: { state: true },
    };

    static styles = styles;

    /** The alert type, which sets the color and the icon. */
    declare variant: SiteAlertVariant;
    /** The header. Leave it out for a body-only alert. */
    declare header: string;
    /** The message. Content in the default slot takes its place. */
    declare body: string;
    /** Renders the header as a heading of this level (2 to 6). */
    declare headingLevel: number | undefined;
    /** A compact strip with less padding and a smaller icon. */
    declare slim: boolean;
    /** Hides the type icon. */
    declare noIcon: boolean;
    /** The accessible name of the landmark. */
    declare label: string;
    /** A live role, `alert` or `status`, for an alert that appears or changes while the page is open. */
    declare alertRole: 'alert' | 'status' | undefined;
    declare _hasContent: boolean;

    constructor() {
        super();
        this.variant = 'informational';
        this.header = '';
        this.body = '';
        this.slim = false;
        this.noIcon = false;
        this.label = 'Site alert';
        this._hasContent = false;
    }

    private _onSlotChange(event: Event) {
        this._hasContent = (event.target as HTMLSlotElement)
            .assignedNodes({ flatten: true })
            .some((node) => node.nodeType !== Node.TEXT_NODE || !!node.textContent?.trim());
    }

    private _heading() {
        if (!this.header) return nothing;
        const level = Number(this.headingLevel);
        if (!(level >= 2 && level <= 6)) return html`<span data-heading>${this.header}</span>`;
        const tag = unsafeStatic(`h${level}`);
        return staticHtml`<${tag} data-heading>${this.header}</${tag}>`;
    }

    render() {
        const role = this.alertRole === 'alert' || this.alertRole === 'status' ? this.alertRole : undefined;
        return html`<section
            aria-label=${this.label || 'Site alert'}
            data-no-icon=${ifDefined(this.noIcon ? '' : undefined)}
            data-ptrn="site-alert"
            data-slim=${ifDefined(this.slim ? '' : undefined)}
            data-variant=${this.variant === 'info' ? 'informational' : this.variant}
            role=${ifDefined(role)}
        >
            <div data-container>
                ${
                    this.noIcon
                        ? nothing
                        : html`<span aria-hidden="true" data-icon
                              >${unsafeSVG(this.variant === 'emergency' ? errorFill : infoFill)}</span
                          >`
                }
                <div data-content>
                    ${this._heading()}
                    <div data-text>
                        <slot @slotchange=${this._onSlotChange}></slot>${this._hasContent ? nothing : this.body}
                    </div>
                </div>
            </div>
        </section>`;
    }
}

define('ptrn-site-alert', PtrnSiteAlert);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-site-alert': PtrnSiteAlert;
    }
}
