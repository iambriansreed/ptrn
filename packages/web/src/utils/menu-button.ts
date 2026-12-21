import expandMore from '@ptrn/icons/ExpandMore.svg';
import { LitElement, PropertyDeclarations, PropertyValues, TemplateResult, html, nothing } from 'lit';
import { autoUpdate, place } from './floating';
import { icon } from './icon';
import { uniqueId } from './id';

export type MenuPlacement = 'bottom-end' | 'bottom-start';

/** What the base needs to know about an item: whether the arrows skip it. */
export type MenuButtonEntry = { disabled?: boolean };

type TriggerOptions = {
    label: string;
    size: string;
    variant: string;
    width?: string;
    disabled?: boolean;
    ariaLabel?: string;
    /** The button content; the label and the turning arrow when left out. */
    content?: TemplateResult;
    /** Content before the label, such as an icon. */
    before?: TemplateResult;
};

/**
 * The menu button pattern of @ptrn/react's `useMenuButton`, for elements that draw a button and the menu it opens in
 * one shadow root (MenuButton, MenuLanguage): `aria-controls` cannot reach across a shadow boundary, so the two live
 * together.
 *
 * - Enter, Space or ArrowDown on the button opens the menu on the first item; ArrowUp on the last.
 * - In the menu the arrows move with wrapping and skip disabled items, Home and End jump, Escape closes onto the button
 *   and does not bubble, and Tab closes and moves on.
 * - A click outside the button and the menu closes it.
 *
 * Subclasses list their items with `_entries()`, draw the button with `_renderTrigger()` and the menu with
 * `_renderMenu()`, and call `_choose()` when an item is picked.
 */
export class MenuButtonElement extends LitElement {
    static properties: PropertyDeclarations = {
        placement: { type: String },
        _open: { state: true },
        _active: { state: true },
        _keyboard: { state: true },
    };

    /** Which edge of the button the menu lines up with. */
    declare placement: MenuPlacement;
    declare _open: boolean;
    /** The index of the focused item. */
    declare _active: number;
    /**
     * Whether the keyboard moved focus onto the active item. Only then is it highlighted: a menu opened by a click
     * focuses its first item too, and a grey row nobody pointed at looks like a stuck hover. Tracked here rather than
     * with :focus-visible, which browsers set differently for focus moved by script.
     */
    declare _keyboard: boolean;

    protected readonly _menuId = uniqueId('ptrn-menu');
    private _stopUpdates: (() => void) | null = null;

    constructor() {
        super();
        this.placement = 'bottom-start';
        this._open = false;
        this._active = 0;
        this._keyboard = false;
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._close();
        this._hideMenu();
    }

    /** The items, in order. One with `disabled: true` is skipped by the arrows. */
    protected _entries(): object[] {
        return [];
    }

    /** Whether the button is disabled, so it does not open. */
    protected _isDisabled() {
        return false;
    }

    protected get _button() {
        return this.renderRoot.querySelector<HTMLElement>('[data-menu-trigger]');
    }

    protected get _menu() {
        return this.renderRoot.querySelector<HTMLElement>('[data-menu]');
    }

    private _enabledIndexes() {
        return this._entries()
            .map((entry, index) => ((entry as MenuButtonEntry).disabled ? -1 : index))
            .filter((index) => index >= 0);
    }

    protected _openMenu(at: 'first' | 'last' = 'first') {
        if (this._isDisabled()) return;
        const enabled = this._enabledIndexes();
        if (!enabled.length) return;
        this._active = at === 'first' ? enabled[0] : enabled[enabled.length - 1];
        this._open = true;
    }

    protected _close(refocus = false) {
        if (!this._open) return;
        this._open = false;
        if (refocus) this._button?.focus();
    }

    protected updated(changed: PropertyValues) {
        if (changed.has('_open')) {
            if (this._open) this._showMenu();
            else this._hideMenu();
        }
        if (this._open && (changed.has('_active') || changed.has('_open'))) {
            const item = this._menu?.querySelectorAll<HTMLElement>('[data-menu-item]')[this._active];
            item?.focus();
            item?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
    }

    private _showMenu() {
        const menu = this._menu;
        const button = this._button;
        if (!menu || !button) return;
        menu.showPopover();
        const update = () => place(button, menu, { placement: this.placement, offset: 4 });
        update();
        this._stopUpdates = autoUpdate(button, menu, update);
        document.addEventListener('mousedown', this._onDocumentMouseDown);
    }

    private _hideMenu() {
        this._stopUpdates?.();
        this._stopUpdates = null;
        document.removeEventListener('mousedown', this._onDocumentMouseDown);
    }

    private readonly _onDocumentMouseDown = (event: MouseEvent) => {
        const path = event.composedPath();
        if (path.includes(this._menu as EventTarget) || path.includes(this._button as EventTarget)) return;
        this._close();
    };

    /** Focus leaving both the button and the menu (Tab) closes the menu. */
    protected _onFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        if (next && (this._menu?.contains(next) || this._button?.contains(next))) return;
        this._close();
    }

    protected _onTriggerClick() {
        if (this._open) this._close();
        else {
            this._keyboard = false;
            this._openMenu();
        }
    }

    protected _onTriggerKeyDown(event: KeyboardEvent) {
        if (this._open) return;
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this._keyboard = true;
            this._openMenu('first');
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            this._keyboard = true;
            this._openMenu('last');
        }
    }

    protected _onMenuKeyDown(event: KeyboardEvent) {
        const enabled = this._enabledIndexes();
        const position = enabled.indexOf(this._active);
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) this._keyboard = true;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            const step = event.key === 'ArrowDown' ? 1 : -1;
            this._active = enabled[(position + step + enabled.length) % enabled.length];
        } else if (event.key === 'Home') {
            this._active = enabled[0];
        } else if (event.key === 'End') {
            this._active = enabled[enabled.length - 1];
        } else if (event.key === 'Escape') {
            this._close(true);
        } else if (event.key === 'Tab') {
            this._close();
            return;
        } else {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
    }

    /** Closes the menu onto the button, for an item that was chosen. */
    protected _choose() {
        this._close(true);
    }

    /** The button: a React Button with `aria-haspopup`, `aria-expanded` and `aria-controls` while open. */
    protected _renderTrigger({ label, size, variant, width, disabled, ariaLabel, content, before }: TriggerOptions) {
        return html`<button
            aria-controls=${this._open ? this._menuId : nothing}
            aria-expanded=${this._open ? 'true' : 'false'}
            aria-haspopup="menu"
            aria-label=${ariaLabel || nothing}
            ?data-open=${this._open}
            data-menu-trigger
            data-size=${size}
            data-variant=${variant}
            data-width=${width || nothing}
            ?disabled=${disabled}
            type="button"
            @click=${this._onTriggerClick}
            @focusout=${this._onFocusOut}
            @keydown=${this._onTriggerKeyDown}
        >
            ${
                content ??
                html`${before ?? nothing}<span data-button-label>${label}</span>
                    <span aria-hidden="true" data-button-icon data-menu-button-arrow>${icon(expandMore)}</span>`
            }
            <span aria-hidden="true" data-touch-target></span>
        </button>`;
    }

    /** The menu panel, rendered only while open, in the top layer. Each item carries `data-menu-item`. */
    protected _renderMenu(label: string, items: TemplateResult[], style?: string) {
        if (!this._open) return nothing;
        return html`<div
            aria-label=${label}
            data-menu
            id=${this._menuId}
            popover="manual"
            role="menu"
            style=${style || nothing}
            @focusout=${this._onFocusOut}
            @keydown=${this._onMenuKeyDown}
        >
            ${items}
        </div>`;
    }

    /** The roving tabindex and highlight for the item at `index`. */
    protected _itemState(index: number) {
        return { active: this._keyboard && index === this._active, tabindex: index === this._active ? 0 : -1 };
    }
}
