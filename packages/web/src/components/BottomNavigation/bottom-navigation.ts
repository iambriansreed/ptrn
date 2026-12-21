import { PropertyDeclarations, html, nothing } from 'lit';
import { define } from '../../utils/define';
import { PtrnTabListBase } from '../SegmentedControl/tab-list';
import './bottom-navigation-item';
import styles from './bottom-navigation.scss';

/** The bar's height, as `$height` in bottom-navigation.scss: what a fixed bar keeps clear at the bottom of the page. */
const BAR_HEIGHT = 'calc(var(--usa-spacing-6) + var(--usa-spacing-05))';

/**
 * A bar at the bottom of the screen that shows three to five top-level destinations in a mobile application. It is a
 * tab list, as a native app's tab bar is: the arrow keys move between destinations and the view each one shows is
 * yours. With fewer than two items it renders nothing.
 *
 * How the React props carry over:
 *
 * - `options` becomes `ptrn-bottom-navigation-item` child elements (`value`, `label`, `disabled`, `badge`; `icon` and
 *   `iconSelected` are the `icon` and `icon-selected` slots)
 * - `value` becomes the `value` attribute
 * - `onChange` becomes the `ptrn-change` event
 * - `label`, `variant` and `mode` become attributes of the same name
 *
 * @fires {CustomEvent<{ value: string }>} ptrn-change - After the user selects another destination.
 * @element ptrn-bottom-navigation
 * @slot - `ptrn-bottom-navigation-item` elements.
 */
export class PtrnBottomNavigation extends PtrnTabListBase {
    static properties: PropertyDeclarations = {
        variant: { type: String, reflect: true },
        mode: { type: String, reflect: true },
    };

    static styles = styles;

    /** How the bar appears. */
    declare variant: 'flat' | 'elevated';
    /**
     * `inline` renders the bar where it is placed. `fixed` pins it to the bottom of the viewport and holds its height
     * where it is placed, so the end of the page can scroll out from under it, and scrolling to a focused element stops
     * above it.
     */
    declare mode: 'inline' | 'fixed';

    /** Whether this bar set the page's scroll-padding-bottom, so it only clears what it set. */
    private _paddedPage = false;

    constructor() {
        super();
        this.variant = 'flat';
        this.mode = 'inline';
        this.size = 'large';
    }

    protected get itemTag() {
        return 'ptrn-bottom-navigation-item';
    }

    /** Whether every destination has an href, which makes the bar a navigation landmark of links. */
    private get _links() {
        const items = this.items;
        return items.length > 0 && items.every((item) => item.hasAttribute('href'));
    }

    protected get roving() {
        return !this._links;
    }

    protected renderList() {
        if (!this._links) return super.renderList();
        return html`<nav aria-label=${this.label}>
            <div data-size=${this.size} data-width=${this.width} role="list">
                <slot @slotchange=${() => this.requestUpdate()}></slot>
            </div>
        </nav>`;
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._padPage(false);
    }

    protected updated() {
        super.updated();
        this._padPage(this.mode === 'fixed' && this.items.length >= 2);
    }

    /**
     * A fixed bar covers the bottom of the screen, so scrolling to a focused element stops above it (WCAG technique
     * C43). React's stylesheet does this with `html:has()`, which cannot see into a shadow root, so the element sets
     * it.
     */
    private _padPage(pad: boolean) {
        if (pad === this._paddedPage) return;
        document.documentElement.style.scrollPaddingBottom = pad ? BAR_HEIGHT : '';
        // A page ptrn-fab at the bottom reads this to sit above the bar.
        if (pad) document.documentElement.style.setProperty('--bottom-navigation-height', BAR_HEIGHT);
        else document.documentElement.style.removeProperty('--bottom-navigation-height');
        this._paddedPage = pad;
    }

    render() {
        // React renders nothing for fewer than two options; the slot stays so the bar notices new items.
        if (this.items.length < 2) return html`<slot hidden @slotchange=${() => this.requestUpdate()}></slot>`;
        return html`<div data-bar data-mode=${this.mode} data-variant=${this.variant}>${this.renderList()}</div>
            ${
                // The fixed bar covers the bottom of the screen; this holds its height, so the page ends above it.
                this.mode === 'fixed' ? html`<div aria-hidden="true" data-spacer></div>` : nothing
            }`;
    }
}

define('ptrn-bottom-navigation', PtrnBottomNavigation);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-bottom-navigation': PtrnBottomNavigation;
    }
}
