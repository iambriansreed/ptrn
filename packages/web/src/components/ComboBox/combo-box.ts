import cancelIcon from '@ptrn/icons/Cancel.svg';
import arrowDown from '@ptrn/icons/ExpandMore.svg';
import { PropertyValues, html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from '../../utils/define';
import { icon } from '../../utils/icon';
import { InputBase } from '../../utils/input-base';
import styles from './combo-box.scss';

type Option = { id: string; value: string; label: string; disabled: boolean };

const LIST_ID = 'list';

/** Options whose label starts with the query come first, then those that contain it, as in USWDS. */
function filterOptions(options: Option[], query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    const startsWith = options.filter((option) => option.label.toLowerCase().startsWith(q));
    const contains = options.filter((option) => !startsWith.includes(option) && option.label.toLowerCase().includes(q));
    return [...startsWith, ...contains];
}

/**
 * A field that replaces a select when there are too many options to scroll: type to filter the list, then choose one.
 * It holds one of its options or nothing, never free text, and submits the option's value with its form under `name`.
 *
 * Follows the USWDS combo box, which enhances a `<select>`: the options are `<option>` children (`value`, the text as
 * the label, `disabled`). A toggle button opens the full list, a clear button empties the field, typing narrows the
 * list to options that start with and then contain the text, the number of results is announced, and leaving the field
 * puts back the chosen option's label (or empties text that matches none). Focus stays in the field; the active option
 * is aria-activedescendant. The field needs a name: `aria-label`, or `label` for a visible one.
 *
 * @fires {CustomEvent<{ value: string; option?: { value: string; label: string } }>} ptrn-change - After the user
 *   chooses an option or clears the field. `detail.value` is the option's value, or empty.
 * @fires {Event} change - With `ptrn-change`, so code that listens for the native event works too.
 * @element ptrn-combo-box
 * @slot - `<option>` elements, as in a select.
 */
export class PtrnComboBox extends InputBase {
    static properties = {
        disableFiltering: { type: Boolean, attribute: 'disable-filtering' },
        scrollLimit: { type: Number, attribute: 'scroll-limit' },
        _options: { state: true },
        _text: { state: true },
        _pristine: { state: true },
        _open: { state: true },
        _active: { state: true },
        _announcements: { state: true },
    };

    static styles = styles;

    /** Shows every option while typing and only moves the active option to the first match. */
    declare disableFiltering: boolean;
    /** How many options show before the list scrolls. */
    declare scrollLimit: number | undefined;
    declare _options: Option[];
    declare _text: string;
    declare _pristine: boolean;
    declare _open: boolean;
    declare _active: string | null;
    declare _announcements: number;

    private readonly _observer = new MutationObserver(() => this._readOptions());

    constructor() {
        super();
        this.disableFiltering = false;
        this.scrollLimit = 6;
        this._options = [];
        this._text = '';
        this._pristine = true;
        this._open = false;
        this._active = null;
        this._announcements = 0;
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
        this._readOptions();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _readOptions() {
        this._options = [...this.querySelectorAll('option')].map((option, index) => ({
            id: `option-${index}`,
            value: option.value,
            label: option.textContent?.trim() ?? '',
            disabled: option.disabled,
        }));
    }

    private get _selected() {
        return this._options.find((option) => option.value === this.value);
    }

    private get _shown() {
        return this._pristine || this.disableFiltering ? this._options : filterOptions(this._options, this._text);
    }

    private get _selectable() {
        return this._shown.filter((option) => !option.disabled);
    }

    protected willUpdate(changed: PropertyValues) {
        super.willUpdate(changed);
        // A value set from outside shows its label, unless the user is typing.
        if (this._pristine) this._text = this._selected?.label ?? '';
        if ((changed.has('_open') || changed.has('_text') || changed.has('_options')) && this._open) {
            this._announcements += 1;
        }
    }

    protected updated(changed: PropertyValues) {
        super.updated(changed);
        const list = this.renderRoot.querySelector<HTMLElement>(`#${LIST_ID}`);
        if (list) {
            const shown = list.matches(':popover-open');
            if (this._open && !shown) list.showPopover();
            if (!this._open && shown) list.hidePopover();
        }
        if (changed.has('_active') && this._active) {
            this.renderRoot.querySelector(`#${this._active}`)?.scrollIntoView({ block: 'nearest' });
        }
    }

    private get _editable() {
        return !this._isDisabled && !this.readOnly;
    }

    private _show() {
        if (!this._editable) return;
        this._open = true;
        if (this._pristine && this._selected) this._active = this._selected.id;
    }

    private _hide() {
        this._open = false;
        this._active = null;
    }

    private _choose(option: Option) {
        if (option.disabled) return;
        this._text = option.label;
        this._pristine = true;
        this._hide();
        this.value = option.value;
        this._emitChange(this.value, { option: { value: option.value, label: option.label } });
        this._input?.focus();
    }

    /** Puts back the chosen option's label, or empties the field when nothing is chosen. */
    private _reset() {
        this._text = this._selected?.label ?? '';
        this._pristine = true;
    }

    /** Enter without an active option chooses an option whose label is exactly the text, else resets. */
    private _complete() {
        const text = this._text.trim().toLowerCase();
        const match = text ? this._options.find((o) => !o.disabled && o.label.toLowerCase() === text) : undefined;
        if (match) this._choose(match);
        else this._reset();
        this._hide();
    }

    protected _onInput(event: Event) {
        this._text = (event.target as HTMLInputElement).value;
        this._pristine = false;
        this._active = null;
        if (this._editable) this._open = true;
        if (this.disableFiltering && this._text.trim()) {
            this._active = filterOptions(this._selectable, this._text)[0]?.id ?? null;
        }
    }

    protected _clear() {
        this._text = '';
        this._pristine = false;
        if (this.value) {
            this.value = '';
            this._emitChange('');
        }
        this._input?.focus();
    }

    private _onKeyDown(event: KeyboardEvent) {
        if (!this._editable) return;
        const selectable = this._selectable;
        const index = selectable.findIndex((option) => option.id === this._active);
        const active = selectable[index];

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            this._open = true;
            this._active = (index < 0 ? selectable[0] : (selectable[index + 1] ?? active))?.id ?? null;
        } else if (event.key === 'ArrowUp' && this._open) {
            event.preventDefault();
            // Up from the first option goes back to the text, and closes the list, as in USWDS.
            if (index <= 0) this._hide();
            else this._active = selectable[index - 1].id;
        } else if (event.key === 'Enter') {
            event.preventDefault();
            if (this._open && active) this._choose(active);
            else this._complete();
        } else if (event.key === 'Escape' && (this._open || !this._pristine)) {
            event.preventDefault();
            this._hide();
            this._reset();
        } else if (event.key === 'Tab' && this._open && active) {
            this._choose(active);
        }
    }

    /** Leaving the element closes the list and puts back the chosen label. */
    private _onFocusOut(event: FocusEvent) {
        if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
        this._hide();
        this._reset();
    }

    private _renderList() {
        const shown = this._shown;
        const limit = Number(this.scrollLimit);
        const scrolls = this._open && limit > 0 && limit < shown.length;

        return html`<div
            aria-label="Options"
            data-ptrn-owner="combo-box"
            data-ptrn-utility="menu"
            id=${LIST_ID}
            popover="manual"
            role="listbox"
            style=${styleMap(
                scrolls ? { maxHeight: `calc((var(--usa-spacing-6) + var(--usa-spacing-05)) * ${limit})` } : {},
            )}
            tabindex="-1"
            @mousedown=${(event: MouseEvent) => event.preventDefault()}
        >
            ${
                this._open && !shown.length
                    ? html`<div aria-disabled="true" aria-selected="false" data-ptrn="no-items-found" role="option">
                          <div data-message>No results found</div>
                      </div>`
                    : nothing
            }
            ${
                this._open
                    ? shown.map(
                          (option, index) =>
                              html`<div
                                  aria-posinset=${index + 1}
                                  aria-selected=${String(option.value === this.value && !!this._selected)}
                                  aria-setsize=${shown.length}
                                  data-ptrn="list-item"
                                  data-ptrn-owner="combo-box"
                                  id=${option.id}
                                  role="option"
                                  tabindex="-1"
                                  ?aria-disabled=${option.disabled}
                                  ?data-action=${!option.disabled}
                                  ?data-active=${this._active === option.id}
                                  ?data-disabled=${option.disabled}
                                  @click=${() => this._choose(option)}
                                  @mouseenter=${() => !option.disabled && (this._active = option.id)}
                              >
                                  <span data-item-label><span data-text data-truncated>${option.label}</span></span>
                              </div>`,
                      )
                    : nothing
            }
        </div>`;
    }

    render() {
        const shown = this._shown;
        const showClear = !!this._text && this._editable;
        const trailing = html`${
                showClear
                    ? html`<button
                          aria-label="Clear the select contents"
                          data-button
                          data-combo-box-clear
                          data-size=${this.size}
                          data-variant="tertiary"
                          type="button"
                          @click=${this._clear}
                      >
                          <span aria-hidden="true" data-button-icon>${icon(cancelIcon)}</span>
                      </button>`
                    : nothing
            }<button
                aria-label="Toggle the dropdown list"
                data-button
                data-combo-box-toggle
                data-size=${this.size}
                data-variant="tertiary"
                tabindex="-1"
                type="button"
                ?disabled=${!this._editable}
                @click=${() => {
                    if (this._open) this._hide();
                    else this._show();
                    this._input?.focus();
                }}
            >
                <span aria-hidden="true" data-button-icon>${icon(arrowDown)}</span>
            </button>`;

        const box = this._renderInputBox({
            type: 'text',
            autocomplete: 'off',
            clearable: false,
            owner: 'combo-box',
            text: this._text,
            trailing,
            combobox: {
                controls: LIST_ID,
                expanded: this._open,
                activeDescendant: (this._open && this._active) || undefined,
            },
            onKeyDown: (event) => this._onKeyDown(event),
        });

        return html`<div
                data-ptrn="combo-box"
                ?data-open=${this._open}
                @click=${(event: MouseEvent) => {
                    if ((event.target as HTMLElement).matches('[data-main-input]')) this._show();
                }}
                @focusout=${this._onFocusOut}
            >
                ${this._renderField(box)}
            </div>
            ${this._renderList()}
            ${keyed(
                this._announcements,
                html`<div aria-live="polite" data-sr-only role="status">
                    ${
                        this._open
                            ? shown.length
                                ? `${shown.length} result${shown.length > 1 ? 's' : ''} available.`
                                : 'No results.'
                            : ''
                    }
                </div>`,
            )}
            <slot hidden @slotchange=${() => this._readOptions()}></slot>`;
    }
}

define('ptrn-combo-box', PtrnComboBox);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-combo-box': PtrnComboBox;
    }
}
