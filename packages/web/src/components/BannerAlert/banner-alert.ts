import checkCircleFill from '@ptrn/icons/CheckCircle.svg';
import close from '@ptrn/icons/Close.svg';
import errorFill from '@ptrn/icons/Error.svg';
import infoFill from '@ptrn/icons/Info.svg';
import warningFill from '@ptrn/icons/Warning.svg';
import { LitElement, html, nothing } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import '../Button/button';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import styles from './banner-alert.scss';

/** 'info' is the same as 'informational'. */
export type BannerAlertVariant = 'emergency' | 'error' | 'info' | 'informational' | 'success' | 'warning';
export type BannerAlertRole = 'alert' | 'region' | 'status';

const VARIANT_ICON: Record<Exclude<BannerAlertVariant, 'info'>, string> = {
    emergency: errorFill,
    error: errorFill,
    informational: infoFill,
    success: checkCircleFill,
    warning: warningFill,
};

/** The role USWDS recommends for each type, as in `@ptrn/react`'s BannerAlert. */
const VARIANT_ROLE: Record<Exclude<BannerAlertVariant, 'info'>, BannerAlertRole> = {
    emergency: 'alert',
    error: 'alert',
    informational: 'region',
    success: 'status',
    warning: 'region',
};

/** The word that names each type. It labels a region alert that has no header. */
const VARIANT_NAME: Record<Exclude<BannerAlertVariant, 'info'>, string> = {
    emergency: 'Emergency',
    error: 'Error',
    informational: 'Information',
    success: 'Success',
    warning: 'Warning',
};

/**
 * A visual and contextual message used to communicate an important message or notification to users relating to a
 * status or the body content of a page.
 *
 * How the React props carry over:
 *
 * - `variant`, `header`, `body`, `elevated` and `slim` become attributes of the same name; text in the default slot takes
 *   the place of `body`. `noIcon` becomes `no-icon`, `headingLevel` becomes `heading-level`, and `role` becomes
 *   `alert-role` (a `role` on the element itself would give the host a role too).
 * - The inner alert takes the role USWDS recommends for the type (alert for error and emergency, status for success, a
 *   region labelled by the header for informational and warning) unless `role` names another.
 * - `onClose` becomes the `closable` attribute, which shows the Close button, and the `ptrn-close` event it fires. The
 *   element does not remove itself: remove or hide it in the listener, as the React parent does.
 * - `callToAction` becomes the `action-label` attribute, which shows the button, and the `ptrn-action` event it fires.
 *
 * @fires {CustomEvent<null>} ptrn-close - The Close button was activated.
 * @fires {CustomEvent<null>} ptrn-action - The call-to-action button was activated.
 * @element ptrn-banner-alert
 * @slot - The body text. Text here takes the place of `body`.
 */
export class PtrnBannerAlert extends LitElement {
    static properties = {
        variant: { type: String, reflect: true },
        header: { type: String },
        body: { type: String },
        elevated: { type: Boolean, reflect: true },
        closable: { type: Boolean, reflect: true },
        actionLabel: { type: String, attribute: 'action-label' },
        slim: { type: Boolean, reflect: true },
        noIcon: { type: Boolean, reflect: true, attribute: 'no-icon' },
        headingLevel: { type: Number, attribute: 'heading-level' },
        alertRole: { type: String, attribute: 'alert-role' },
        _hasContent: { state: true },
    };

    static styles = styles;

    /** The color variant, which also picks the icon. */
    declare variant: BannerAlertVariant;
    /** The header of the banner alert. */
    declare header: string;
    /** The body of the banner alert. Text in the default slot takes its place. */
    declare body: string;
    /** Adds a drop shadow. */
    declare elevated: boolean;
    /** Shows a Close button, which fires `ptrn-close`. */
    declare closable: boolean;
    /** The label of the call-to-action button, which fires `ptrn-action`. Without it there is no button. */
    declare actionLabel: string;
    /** A compact alert with less padding and a smaller icon. */
    declare slim: boolean;
    /** Hides the type icon. */
    declare noIcon: boolean;
    /** Renders the header as a heading of this level (2 to 6). */
    declare headingLevel: number | undefined;
    /** The role of the inner alert. Leave it out for the one USWDS recommends for the type. */
    declare alertRole: BannerAlertRole | undefined;
    declare _hasContent: boolean;

    constructor() {
        super();
        this.variant = 'informational';
        this.header = '';
        this.body = '';
        this.elevated = false;
        this.closable = false;
        this.actionLabel = '';
        this.slim = false;
        this.noIcon = false;
        this._hasContent = false;
    }

    private _onSlotChange(event: Event) {
        this._hasContent = (event.target as HTMLSlotElement)
            .assignedNodes()
            .some((node) => node.nodeType !== Node.TEXT_NODE || !!node.textContent?.trim());
    }

    private _heading() {
        const level = Number(this.headingLevel);
        if (!(level >= 2 && level <= 6)) return html`<span data-heading>${this.header}</span>`;
        const tag = unsafeStatic(`h${level}`);
        return staticHtml`<${tag} data-heading>${this.header}</${tag}>`;
    }

    private _close() {
        return this.closable
            ? html`<ptrn-button
                  icon-only
                  label="Close"
                  size="small"
                  variant="tertiary"
                  @click=${() => emit(this, 'ptrn-close', null)}
                  >${unsafeSVG(close.replace('<svg', '<svg slot="icon"'))}</ptrn-button
              >`
            : nothing;
    }

    render() {
        const named = this.variant === 'info' ? 'informational' : this.variant;
        const variant = VARIANT_ICON[named as keyof typeof VARIANT_ICON]
            ? (named as keyof typeof VARIANT_ICON)
            : 'informational';
        const role =
            this.alertRole && this.alertRole in { alert: 1, region: 1, status: 1 }
                ? this.alertRole
                : VARIANT_ROLE[variant];
        return html`<div
            aria-label=${ifDefined(role === 'region' ? this.header || VARIANT_NAME[variant] : undefined)}
            data-elevated=${ifDefined(this.elevated ? '' : undefined)}
            data-no-icon=${ifDefined(this.noIcon ? '' : undefined)}
            data-ptrn="banner-alert"
            data-slim=${ifDefined(this.slim ? '' : undefined)}
            data-variant=${variant}
            role=${role}
        >
            ${this.noIcon ? nothing : html`<div aria-hidden="true" data-icon-bar>${unsafeSVG(VARIANT_ICON[variant])}</div>`}
            <div data-content>
                ${this.header ? html`<div data-header>${this._heading()} ${this._close()}</div>` : nothing}
                <div data-body>
                    <div data-body-row>
                        <span data-text
                            ><slot @slotchange=${this._onSlotChange}></slot
                            >${this._hasContent ? nothing : this.body}</span
                        >
                        ${this.header ? nothing : this._close()}
                    </div>
                    ${
                        this.actionLabel
                            ? html`<ptrn-button
                                  label=${this.actionLabel}
                                  size="small"
                                  variant="tertiary"
                                  @click=${() => emit(this, 'ptrn-action', null)}
                              ></ptrn-button>`
                            : nothing
                    }
                </div>
            </div>
        </div>`;
    }
}

define('ptrn-banner-alert', PtrnBannerAlert);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-banner-alert': PtrnBannerAlert;
    }
}
