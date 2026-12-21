import searchIcon from '@ptrn/icons/Search.svg';
import { PropertyValues, html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import { icon } from '../../utils/icon';
import { InputBase } from '../../utils/input-base';
import styles from './search.scss';
import './search-item';

type Result = { id: string; label: string };

const MENU_ID = 'menu';
const NO_RESULTS_ID = 'no-results';

/**
 * A search field with a submit button, as the USWDS search component has: the field and the button joined, in three
 * sizes, the button showing "Search" at medium and large and only the search icon at small. It sits in a search
 * landmark. The button, or Enter while no result is active, fires `ptrn-submit` and submits the form around the
 * element. `hide-submit-button` leaves the button out and shows a search icon in the field.
 *
 * The results are `ptrn-search-item` children. Typing opens the ones whose label contains the query (any case), with
 * the first one active; ArrowDown opens them all from an empty field. The field is a combobox and focus never leaves
 * it: ArrowDown and ArrowUp move the active result, Enter chooses it and Escape closes the list until the next
 * keystroke, while ArrowLeft, ArrowRight and Space edit the text. When there are items and none matches the query, the
 * list shows "No results found" and announces it. With no `ptrn-search-item` children it shows no list at all and works
 * as a plain search field, for a page that searches on `ptrn-change` and shows the results itself. The field needs a
 * name: `aria-label`, or `label` for a visible one. It is a form control: it submits `name` and the text with its
 * form.
 *
 * @fires {CustomEvent<{ value: string; item?: { label: string } }>} ptrn-change - After the user types, clears the
 *   field or chooses a result. `detail.value` is the new text; `detail.item` is the result chosen, if any.
 * @fires {Event} change - With `ptrn-change`, so code that listens for the native event works too.
 * @fires {CustomEvent<{ value: string }>} ptrn-submit - When the user submits the search, with the text.
 * @element ptrn-search
 * @slot - `ptrn-search-item` elements, one per result.
 * @slot trailing - Shown after the input, before the clear button.
 */
export class PtrnSearch extends InputBase {
    static properties = {
        noResultsMessage: { type: String, attribute: 'no-results-message' },
        submitLabel: { type: String, attribute: 'submit-label' },
        hideSubmitButton: { type: Boolean, attribute: 'hide-submit-button' },
        scrollLimit: { type: Number, attribute: 'scroll-limit' },
        _focused: { state: true },
        _dismissed: { state: true },
        _active: { state: true },
        _hasTrailing: { state: true },
        _announcements: { state: true },
    };

    static styles = styles;

    /** A second line under "No results found". */
    declare noResultsMessage: string;
    /** The text of the submit button, and its name at `small`, where it shows only the icon. */
    declare submitLabel: string;
    /** Leaves out the submit button, for a search that acts as the user types. */
    declare hideSubmitButton: boolean;
    /** How many results show before the list scrolls. */
    declare scrollLimit: number | undefined;
    declare _focused: boolean;
    declare _dismissed: boolean;
    declare _active: string | null;
    declare _hasTrailing: boolean;
    declare _announcements: number;

    constructor() {
        super();
        this.placeholder = 'Search';
        this.noResultsMessage = '';
        this.submitLabel = 'Search';
        this.hideSubmitButton = false;
        this.scrollLimit = undefined;
        this._focused = false;
        this._dismissed = false;
        this._active = null;
        this._hasTrailing = false;
        this._announcements = 0;
    }

    private get _items(): Result[] {
        return [...this.children]
            .filter((child) => child.localName === 'ptrn-search-item')
            .map((item, index) => ({ id: `result-${index}`, label: item.getAttribute('label') ?? '' }))
            .filter((item) => item.label);
    }

    private get _results() {
        const query = String(this.value ?? '')
            .trim()
            .toLowerCase();
        return this._items.filter((item) => !query || item.label.toLowerCase().includes(query));
    }

    private get _hasQuery() {
        return !!String(this.value ?? '').trim().length;
    }

    /** Only with items to search: without any, the field is a plain search field and has nothing to report. */
    private get _noResults() {
        return this._hasQuery && this._items.length > 0 && this._results.length === 0;
    }

    /** The ids the arrow keys move through: the results, or the "No results found" row standing in for them. */
    private get _ids() {
        return this._noResults ? [NO_RESULTS_ID] : this._results.map((result) => result.id);
    }

    private get _open() {
        return this._active !== null;
    }

    /** Which row is active, from focus, dismissal and the query, as the React Search works it out. */
    protected willUpdate(changed: PropertyValues) {
        super.willUpdate(changed);
        const ids = this._ids;
        if (!this._focused || this._dismissed) {
            this._active = null;
        } else if (this._noResults) {
            this._active = NO_RESULTS_ID;
        } else {
            if (this._active && !ids.includes(this._active)) this._active = ids[0] ?? null;
            if (!this._active) this._active = this._hasQuery ? (ids[0] ?? null) : null;
        }
        if (changed.has('value') && this._noResults) this._announcements += 1;
    }

    protected updated(changed: PropertyValues) {
        super.updated(changed);
        const menu = this.renderRoot.querySelector<HTMLElement>(`#${MENU_ID}`);
        if (menu) {
            const shown = menu.matches(':popover-open');
            if (this._open && !shown) menu.showPopover();
            if (!this._open && shown) menu.hidePopover();
        }
        if (changed.has('_active') && this._active) {
            this.renderRoot
                .querySelector(`#${this._active}`)
                ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        }
    }

    protected _onInput(event: Event) {
        this._dismissed = false;
        super._onInput(event);
    }

    protected _clear() {
        this._dismissed = false;
        super._clear();
    }

    /** Fires ptrn-submit and submits the form around the element, as the USWDS search form does. */
    private _submit() {
        emit(this, 'ptrn-submit', { value: String(this.value ?? '') });
        this.form?.requestSubmit();
    }

    private _move(step: 1 | -1) {
        const ids = this._ids;
        if (!ids.length) return;
        const index = this._active ? ids.indexOf(this._active) : -1;
        this._active = index < 0 ? ids[0] : ids[(index + step + ids.length) % ids.length];
    }

    private _choose(result: Result) {
        this.value = result.label;
        this._dismissed = true;
        this._active = null;
        this._emitChange(this.value, { item: { label: result.label } });
    }

    /** Up and Down move through the results (Down opens them); Enter and Escape act only while the list is open. */
    private _onKeyDown(event: KeyboardEvent) {
        const open = this._open;
        let handled = true;
        if (event.key === 'ArrowDown') {
            this._dismissed = false;
            this._move(1);
        } else if (event.key === 'ArrowUp') {
            if (open) this._move(-1);
        } else if (event.key === 'Enter' && open) {
            const result = this._results.find((entry) => entry.id === this._active);
            if (result) this._choose(result);
        } else if (event.key === 'Enter' && !open) {
            this._submit();
        } else if (event.key === 'Escape' && open) {
            this._dismissed = true;
            this._active = null;
        } else {
            handled = false;
        }
        if (handled) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    /** Leaving the field for anything outside the element closes the list. */
    private _onFocusOut(event: FocusEvent) {
        if (!this.renderRoot.contains(event.relatedTarget as Node | null)) this._focused = false;
    }

    private _renderResults() {
        const results = this._results;
        const limit = Number(this.scrollLimit);
        const scrolls = this._open && limit > 0 && limit <= results.length;
        const value = String(this.value ?? '');

        return html`<div
            aria-label="Search results"
            data-ptrn-owner="select"
            data-ptrn-utility="menu"
            id=${MENU_ID}
            popover="manual"
            role="listbox"
            style=${styleMap(
                scrolls ? { maxHeight: `calc((var(--usa-spacing-6) + var(--usa-spacing-05)) * ${limit})` } : {},
            )}
            tabindex="-1"
            @mousedown=${(event: MouseEvent) => event.preventDefault()}
        >
            ${
                this._active === NO_RESULTS_ID
                    ? html`<div
                          aria-disabled="true"
                          aria-selected="false"
                          data-ptrn="no-items-found"
                          id=${NO_RESULTS_ID}
                          role="option"
                      >
                          <div data-heading>No results found</div>
                          ${this.noResultsMessage ? html`<div data-message>${this.noResultsMessage}</div>` : nothing}
                      </div>`
                    : nothing
            }
            ${results.map(
                (result) =>
                    html`<div
                        aria-selected=${String(value === result.label)}
                        data-action
                        data-ptrn="list-item"
                        data-ptrn-owner="select"
                        id=${result.id}
                        role="option"
                        tabindex="-1"
                        ?data-active=${this._active === result.id}
                        @click=${() => this._choose(result)}
                    >
                        <span data-item-label><span data-text data-truncated>${result.label}</span></span>
                    </div>`,
            )}
        </div>`;
    }

    render() {
        const box = this._renderInputBox({
            type: 'text',
            autocomplete: 'off',
            clearable: true,
            owner: 'search',
            leading: this.hideSubmitButton ? html`${icon(searchIcon)}` : undefined,
            trailing: html`<slot
                name="trailing"
                @slotchange=${(event: Event) =>
                    (this._hasTrailing = (event.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0)}
            ></slot>`,
            trailingHidden: !this._hasTrailing,
            combobox: {
                controls: this._open ? MENU_ID : undefined,
                expanded: this._open,
                activeDescendant: this._active ?? undefined,
            },
            onFocus: () => (this._focused = true),
            onKeyDown: (event) => this._onKeyDown(event),
        });

        const small = this.size === 'small';
        const submit = this.hideSubmitButton
            ? nothing
            : html`<button
                  aria-label=${small ? this.submitLabel : nothing}
                  data-button
                  data-search-submit
                  data-size=${this.size}
                  data-variant="primary"
                  type="button"
                  ?disabled=${this._isDisabled}
                  @click=${this._submit}
              >
                  ${
                      small
                          ? html`<span aria-hidden="true" data-button-icon>${icon(searchIcon)}</span>`
                          : html`<span data-button-label>${this.submitLabel}</span>`
                  }
              </button>`;

        return html`<div
                data-ptrn="search"
                role="search"
                ?data-hide-submit=${this.hideSubmitButton}
                @focusout=${this._onFocusOut}
            >
                ${this._renderField(box)} ${submit}
            </div>
            ${this._renderResults()}
            ${keyed(
                this._announcements,
                html`<div aria-live="assertive" data-sr-only role="alert">
                    ${this._announcements && this._noResults ? 'No results found' : ''}
                </div>`,
            )}
            <slot hidden @slotchange=${() => this.requestUpdate()}></slot>`;
    }
}

define('ptrn-search', PtrnSearch);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-search': PtrnSearch;
    }
}
