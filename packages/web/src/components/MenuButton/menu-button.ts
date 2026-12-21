import { html, nothing } from 'lit';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import { MenuButtonElement } from '../../utils/menu-button';
import '../Tooltip/tooltip';
import './menu-button-item';
import type { MenuButtonSelectDetail, PtrnMenuButtonItem } from './menu-button-item';
import styles from './menu-button.scss';

type Item = { element: PtrnMenuButtonItem; label: string; href: string; subText: string; disabled: boolean };

/**
 * A button that opens a menu of actions, such as the "more" menu on a table row or a card. Choosing an item fires its
 * `ptrn-select` or follows its `href`, and closes the menu.
 *
 * Use `ptrn-select` instead when the choice is a value that stays selected, like a form field.
 *
 * How the React props carry over:
 *
 * | React                                                        | Web Component                                           | Note                                     |
 * | ------------------------------------------------------------ | ------------------------------------------------------- | ---------------------------------------- |
 * | `items[]`                                                    | child `<ptrn-menu-button-item>`s                        | `label`, `href`, `sub-text`, `disabled`. |
 * | `items[].leading`                                            | an icon inside the item                                 |                                          |
 * | `items[].onClick`                                            | `ptrn-select` on the item                               | Bubbles to the menu button too.          |
 * | `icon`                                                       | `slot="icon"`                                           |                                          |
 * | `iconOnly`, `menuWidth`, `menuLabel`, `scrollLimit`          | `icon-only`, `menu-width`, `menu-label`, `scroll-limit` |                                          |
 * | `label`, `size`, `variant`, `width`, `disabled`, `placement` | attributes of the same name                             |                                          |
 * | `aria-label`                                                 | `aria-label` attribute                                  | Names the button and the menu.           |
 *
 * @element ptrn-menu-button
 * @slot icon - The button's icon, decorative. Shown before the label, or alone with `icon-only`.
 * @slot - `ptrn-menu-button-item` elements, in order.
 */
export class PtrnMenuButton extends MenuButtonElement {
    static properties = {
        ...MenuButtonElement.properties,
        label: { type: String },
        iconOnly: { type: Boolean, reflect: true, attribute: 'icon-only' },
        size: { type: String, reflect: true },
        variant: { type: String, reflect: true },
        width: { type: String, reflect: true },
        disabled: { type: Boolean, reflect: true },
        menuWidth: { type: String, attribute: 'menu-width' },
        menuLabel: { type: String, attribute: 'menu-label' },
        scrollLimit: { type: Number, attribute: 'scroll-limit' },
        accessibleLabel: { type: String, attribute: 'aria-label' },
        _items: { state: true },
        _hasIcon: { state: true },
    };

    static styles = styles;

    /** The text of the button, or its tooltip and accessible name with `icon-only`. */
    declare label: string;
    /** Shows only the icon; the label becomes the tooltip and the accessible name. */
    declare iconOnly: boolean;
    /** The size of the button. */
    declare size: 'large' | 'medium' | 'small' | 'x-small';
    /** The color variant of the button. */
    declare variant: 'primary' | 'secondary' | 'tertiary';
    /** `fill` stretches the button to the width of its container; `hug` fits the content. */
    declare width: 'fill' | 'hug';
    /** The button does not open the menu. */
    declare disabled: boolean;
    /** The width of the menu, as a length. Defaults to fit its items. */
    declare menuWidth: string;
    /** The menu's accessible name, when it should differ from the button's. */
    declare menuLabel: string;
    /** The most items the menu shows before it scrolls. */
    declare scrollLimit: number | undefined;
    /** Names the button and the menu, over the label. */
    declare accessibleLabel: string | undefined;
    declare _items: Item[];
    declare _hasIcon: boolean;

    private readonly _observer = new MutationObserver(() => this._readItems());

    constructor() {
        super();
        this.label = '';
        this.iconOnly = false;
        this.size = 'medium';
        this.variant = 'secondary';
        this.width = 'hug';
        this.disabled = false;
        this.menuWidth = '';
        this.menuLabel = '';
        this.scrollLimit = undefined;
        this.accessibleLabel = undefined;
        this._items = [];
        this._hasIcon = false;
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['label', 'href', 'sub-text', 'disabled'],
        });
        this._readItems();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _readItems() {
        this._items = [...this.querySelectorAll<PtrnMenuButtonItem>(':scope > ptrn-menu-button-item')].map(
            (element) => ({
                element,
                label: element.getAttribute('label') ?? '',
                href: element.getAttribute('href') ?? '',
                subText: element.getAttribute('sub-text') ?? '',
                disabled: element.hasAttribute('disabled'),
            }),
        );
        this._hasIcon = !!this.querySelector(':scope > [slot="icon"]');
    }

    protected _entries() {
        return this._items;
    }

    protected _isDisabled() {
        return this.disabled;
    }

    private _select(event: MouseEvent, item: Item, index: number) {
        if (item.disabled) {
            event.preventDefault();
            return;
        }
        this._choose();
        // A link item follows its href; an action fires once focus is back on the button, as React runs onClick.
        if (!item.href) emit<MenuButtonSelectDetail>(item.element, 'ptrn-select', { label: item.label, index });
    }

    private _onItemKeyDown(event: KeyboardEvent) {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        (event.currentTarget as HTMLElement).click();
    }

    /** The item's icon, copied into the menu: a node can only be in one place. */
    private _leading(item: Item) {
        const icon = item.element.firstElementChild?.cloneNode(true) as Element | undefined;
        icon?.setAttribute('aria-hidden', 'true');
        return icon ? html`<span data-leading>${icon}</span>` : nothing;
    }

    private _renderItem(item: Item, index: number) {
        const { active, tabindex } = this._itemState(index);
        const inner = html`${this._leading(item)}<span data-item-label
                ><span data-text>${item.label}</span>${
                    item.subText ? html`<span data-sub-text>${item.subText}</span>` : nothing
                }</span
            >`;
        return item.href && !item.disabled
            ? html`<a
                  data-action
                  ?data-active=${active}
                  data-list-item
                  data-menu-item
                  href=${item.href}
                  role="menuitem"
                  tabindex=${tabindex}
                  @click=${(event: MouseEvent) => this._select(event, item, index)}
                  @keydown=${this._onItemKeyDown}
                  >${inner}</a
              >`
            : html`<div
                  aria-disabled=${item.disabled ? 'true' : nothing}
                  data-action
                  ?data-active=${active}
                  ?data-disabled=${item.disabled}
                  data-list-item
                  data-menu-item
                  role="menuitem"
                  tabindex=${tabindex}
                  @click=${(event: MouseEvent) => this._select(event, item, index)}
                  @keydown=${this._onItemKeyDown}
              >
                  ${inner}
              </div>`;
    }

    private _menuStyle() {
        const limit = Number(this.scrollLimit);
        const scrolls = limit > 0 && limit <= this._items.length;
        return [
            this.menuWidth && this.menuWidth !== 'fit-content' ? `width: ${this.menuWidth}` : '',
            scrolls ? `max-height: calc(var(--list-item-height) * ${limit})` : '',
        ]
            .filter(Boolean)
            .join('; ');
    }

    render() {
        const iconSlot = html`<span aria-hidden="true" data-button-icon ?hidden=${!this._hasIcon}
            ><slot name="icon" @slotchange=${() => this._readItems()}></slot
        ></span>`;
        const iconOnly = this.iconOnly && this._hasIcon;
        const trigger = this._renderTrigger({
            label: this.label,
            size: this.size,
            variant: this.variant,
            width: this.width,
            disabled: this.disabled,
            ariaLabel: iconOnly ? this.accessibleLabel || this.label : this.accessibleLabel,
            content: iconOnly ? iconSlot : undefined,
            before: iconOnly ? undefined : iconSlot,
        });
        return html`${
                iconOnly && !this.disabled ? html`<ptrn-tooltip label=${this.label}>${trigger}</ptrn-tooltip>` : trigger
            }
            ${this._renderMenu(
                this.menuLabel || this.accessibleLabel || this.label,
                this._items.map((item, index) => this._renderItem(item, index)),
                this._menuStyle(),
            )} <slot hidden @slotchange=${() => this._readItems()}></slot>`;
    }
}

define('ptrn-menu-button', PtrnMenuButton);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-menu-button': PtrnMenuButton;
    }
}
