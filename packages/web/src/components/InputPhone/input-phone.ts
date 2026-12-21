import arrowDown from '@ptrn/icons/ExpandMore.svg';
import { AsYouType, getCountryCallingCode } from 'libphonenumber-js';
import { PropertyValues, TemplateResult, html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
    countryCodeData,
    countryCodes,
    guessUserCountryCode,
    isSupportedCountryCode,
    SupportedCountryCode,
} from '../../utils/country-codes';
import { define } from '../../utils/define';
import { resolveInputMask } from '../../utils/input-mask';
import { icon } from '../../utils/icon';
import { InputBase } from '../../utils/input-base';
import styles from './input-phone.scss';

// By name, as people look a country up: in code order the list read "Andorra, United Arab Emirates, Afghanistan".
const COUNTRIES_BY_NAME = [...countryCodes].sort((a, b) =>
    countryCodeData[a].name.localeCompare(countryCodeData[b].name),
);

/** How long typed letters keep adding to one search, as in a native select. */
const TYPE_AHEAD_MS = 500;

/**
 * The list holds every country (over 200), so only the rows in view are rendered, plus this many each side; margins
 * stand in for the rest. Rendering them all made opening the list slow on a slow phone.
 */
const OVERSCAN = 8;

/** A row's height until one has been measured. */
const FALLBACK_ROW_HEIGHT = 40;

const MENU_ID = 'menu';
const optionId = (code: SupportedCountryCode) => `country-${code}`;

/** The country of the typed number, when libphonenumber can tell it and the element supports it. */
function numberCountry(text: string, fallback: SupportedCountryCode): SupportedCountryCode | undefined {
    const formatter = new AsYouType(fallback);
    formatter.input(text);
    const country = formatter.getCountry();
    return isSupportedCountryCode(country) ? country : undefined;
}

/** The `detail` of `ptrn-change`: the number as shown and the country it belongs to. */
export type InputPhoneChangeDetail = { value: string; countryCode: SupportedCountryCode };

/**
 * An input for a phone number, formatted for its country as it is typed. With `international`, users can also choose
 * the country from a list or type a whole "+" number.
 *
 * Only digits can be typed, and the number is formatted for the country as it is typed, "(937) 555-1060" in the United
 * States, unless `disable-formatting`. With `international`, a country button in front of the field shows the calling
 * code and opens the list of countries (Enter, Space or ArrowDown; the arrows move through it and wrap, Enter chooses,
 * Escape closes), and the input also takes "+": a "+" number is formatted for the country of its calling code, which
 * becomes the chosen country. The field is "Phone number input" unless `aria-label` or `label` names it. Its
 * `autocomplete` is `tel-national`, so the browser can fill in the user's own number without the country code the
 * button carries. It is a form control: it submits the number under `name` and the country under `<name>-country-code`,
 * and a form reset goes back to the `value` and `country-code` attributes.
 *
 * @fires {CustomEvent<{ value: string; countryCode: string }>} ptrn-change - As the number is typed or cleared:
 *   `detail.value` is the number as shown, `detail.countryCode` its country. Choosing a country fires nothing; the next
 *   change carries it.
 * @fires {Event} change - With `ptrn-change`, so code that listens for the native event works too.
 * @element ptrn-input-phone
 */
export class PtrnInputPhone extends InputBase {
    static properties = {
        autocomplete: { type: String },
        countryCode: { type: String, attribute: 'country-code' },
        disableFormatting: { type: Boolean, attribute: 'disable-formatting' },
        international: { type: Boolean },
        scrollLimit: { type: Number, attribute: 'scroll-limit' },
        renderFlag: { attribute: false },
        _active: { state: true },
        _announcement: { state: true },
        _scrollTop: { state: true },
    };

    static styles = styles;

    /**
     * The [autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) attribute of the
     * input: `tel-national` (the default), the number without its country code, which the country button holds; a
     * section or kind in front of it, such as `work tel-national`; or `off` for a number that is not the user's own.
     */
    declare autocomplete: AutoFill;
    /**
     * The country of the number, a standard two-letter country code (React's `initialCountryCode`). Without one it is
     * guessed from the user's locale, and `US` when the locale names no supported country.
     */
    declare countryCode: SupportedCountryCode;
    /** Shows and reports the digits as typed instead of formatting them for the country. */
    declare disableFormatting: boolean;
    /**
     * Lets the user choose the country: a country button in front of the input, showing the calling code, opens a list
     * of every supported country. The input also takes a whole international number, such as "+44 20 7946 0958": a
     * number that starts with "+" is formatted for the country of its calling code, and that country is chosen once the
     * code is known. Without it the field takes a national number of `country-code` only, with no country button.
     */
    declare international: boolean;
    /** How many countries show before the list scrolls. */
    declare scrollLimit: number;
    /**
     * A JavaScript property, not an attribute: draws a decorative flag (or any icon) for a country, in the country
     * button and beside each country in the list. Return a string, a node or a Lit template. No flags without it.
     */
    declare renderFlag: ((countryCode: SupportedCountryCode) => unknown) | undefined;
    /** The active country in the open list; null while it is closed. */
    declare _active: SupportedCountryCode | null;
    declare _announcement: string;
    /** How far the open list is scrolled, which decides the rows it renders. */
    declare _scrollTop: number;

    private _announcements = 0;
    private _rowHeight = FALLBACK_ROW_HEIGHT;
    private _scrollFrame = 0;

    constructor() {
        super();
        this.autocomplete = 'tel-national';
        this.countryCode = guessUserCountryCode();
        this.disableFormatting = false;
        this.international = false;
        this.scrollLimit = 5;
        this.renderFlag = undefined;
        this._active = null;
        this._announcement = '';
        this._scrollTop = 0;
    }

    private get _country(): SupportedCountryCode {
        return isSupportedCountryCode(this.countryCode) ? this.countryCode : 'US';
    }

    private get _open() {
        return this._active !== null;
    }

    private get _locked() {
        return this._isDisabled || this.readOnly;
    }

    protected _formValue() {
        if (!this.name) return null;
        const data = new FormData();
        data.append(this.name, this.value);
        data.append(`${this.name}-country-code`, this._country);
        return data;
    }

    protected _resetValue() {
        super._resetValue();
        const code = this.getAttribute('country-code');
        this.countryCode = isSupportedCountryCode(code) ? code : guessUserCountryCode();
    }

    protected willUpdate(changed: PropertyValues) {
        super.willUpdate(changed);
        if (this._locked || !this.international) this._active = null;
        // An active country past the rendered rows (opening on it, or type-ahead) scrolls the list to it first, so
        // aria-activedescendant never names a row that isn't there. A rendered one scrolls itself into view in updated.
        if (changed.has('_active') && this._active) {
            const index = COUNTRIES_BY_NAME.indexOf(this._active);
            const { start, end, viewport } = this._rows();
            if (index < start || index >= end) {
                const top = index * this._rowHeight;
                this._scrollTop = Math.max(0, top < this._scrollTop ? top : top + this._rowHeight - viewport);
            }
        }
    }

    /** The rows to render: those in view and OVERSCAN each side. */
    private _rows() {
        const height = this._rowHeight;
        const menu = this.renderRoot?.querySelector<HTMLElement>(`#${MENU_ID}`);
        const viewport = menu?.clientHeight || Math.max(1, Number(this.scrollLimit) || 5) * height;
        const start = Math.max(0, Math.floor(this._scrollTop / height) - OVERSCAN);
        const end = Math.min(COUNTRIES_BY_NAME.length, Math.ceil((this._scrollTop + viewport) / height) + OVERSCAN);
        return { start, end, viewport };
    }

    private _onListScroll(event: Event) {
        const menu = event.currentTarget as HTMLElement;
        cancelAnimationFrame(this._scrollFrame);
        this._scrollFrame = requestAnimationFrame(() => {
            this._scrollTop = menu.scrollTop;
        });
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        cancelAnimationFrame(this._scrollFrame);
    }

    protected updated(changed: PropertyValues) {
        super.updated(changed);
        const menu = this.renderRoot.querySelector<HTMLElement>(`#${MENU_ID}`);
        if (menu && this._open && !menu.matches(':popover-open')) menu.showPopover();
        if (menu) {
            // Rows are the same height (labels truncate to one line), so one measured row sizes them all.
            const measured = menu.querySelector<HTMLElement>('[role="option"]')?.offsetHeight;
            if (measured && measured !== this._rowHeight) {
                // The scroll position was worked out with the old height: keep it on the same row, and the active row
                // in view.
                const scaled = (this._scrollTop / this._rowHeight) * measured;
                const index = this._active ? COUNTRIES_BY_NAME.indexOf(this._active) : -1;
                const top = index * measured;
                const viewport = menu.clientHeight;
                this._rowHeight = measured;
                if (index < 0 || (top >= scaled && top + measured <= scaled + viewport)) this._scrollTop = scaled;
                else this._scrollTop = top < scaled ? top : Math.max(0, top + measured - viewport);
                // The rows and margins for that height render in the next update; scroll then, or the browser would
                // stop short at the old height.
                this.requestUpdate();
            } else if (
                Math.abs(menu.scrollTop - this._scrollTop) >= 1 &&
                menu.scrollHeight - menu.clientHeight >= this._scrollTop - 1
            ) {
                menu.scrollTop = this._scrollTop;
            }
        }
        if (changed.has('_active') && this._active) {
            this.renderRoot
                .querySelector(`#${optionId(this._active)}`)
                ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        }
    }

    /**
     * The number is masked like any Input: digits only, formatted for the country as they are typed unless formatting
     * is off. A country's numbers vary in length, so the mask is a format function rather than a template.
     */
    protected get _mask() {
        const country = this._country;
        return resolveInputMask({
            format: this.disableFormatting ? (next) => next : (next) => new AsYouType(country).input(next),
            // An international number starts with "+"; AsYouType drops one anywhere else.
            accept: this.international ? /[0-9+]/ : /[0-9]/,
            inputMode: 'tel',
        });
    }

    protected _onInput(event: Event) {
        this.value = this._nextValue(event);
        // A "+" number names its own country by its calling code; until the code is known, or for a national number,
        // the chosen country stands.
        const typed =
            this.international && this.value.trim().startsWith('+')
                ? numberCountry(this.value, this._country)
                : undefined;
        if (typed && typed !== this._country) this.countryCode = typed;
        this._emitChange(this.value, { countryCode: typed ?? this._country });
    }

    protected _clear() {
        this.value = '';
        this._emitChange('', { countryCode: this._country });
        this._input?.focus();
    }

    private _move(step: 1 | -1) {
        const list = COUNTRIES_BY_NAME;
        const index = this._active ? list.indexOf(this._active) : -1;
        this._active = index < 0 ? this._country : list[(index + step + list.length) % list.length];
    }

    private _typed = { text: '', at: 0 };

    /** Letters move to the first country whose name starts with them, as a native select does, opening the list. */
    private _typeAhead(key: string) {
        const now = Date.now();
        const text = now - this._typed.at < TYPE_AHEAD_MS ? this._typed.text + key.toLowerCase() : key.toLowerCase();
        this._typed = { text, at: now };
        // The same letter pressed again steps through the countries it starts.
        const search = /^(.)\1+$/u.test(text) ? text[0] : text;
        const list = COUNTRIES_BY_NAME;
        const start = Math.max(0, list.indexOf(this._active ?? this._country));
        // A new first letter looks past the current country, so pressing it again steps on.
        const order = [...list.slice(start + (search.length === 1 ? 1 : 0)), ...list.slice(0, start + 1)];
        const match = order.find((code) => countryCodeData[code].name.toLowerCase().startsWith(search));
        if (match) this._active = match;
    }

    private _choose(code: SupportedCountryCode) {
        this.countryCode = code;
        this._active = null;
        this._announcements += 1;
        this._announcement = `Selected country code ${countryCodeData[code].name}`;
        this._input?.focus();
    }

    /** Enter and Space open the list on the first country, or choose the active one. */
    private _spaceEnter() {
        // The list opens on the chosen country rather than the first one.
        if (!this._open) this._active = this._country;
        else if (this._active) this._choose(this._active);
    }

    private _onButtonKeyDown(event: KeyboardEvent) {
        if (event.shiftKey) return;
        const key = event.key === ' ' || event.key === 'Spacebar' ? 'Space' : event.key;
        if (key.length === 1 && /\p{L}/u.test(key) && !event.ctrlKey && !event.metaKey && !this._locked)
            this._typeAhead(key);
        // On a closed list ArrowDown opens it on the chosen country, as a native select does.
        else if (key === 'ArrowDown' && !this._open) this._spaceEnter();
        else if (key === 'ArrowDown' || key === 'ArrowRight') this._move(1);
        else if (key === 'ArrowUp' || key === 'ArrowLeft') this._move(-1);
        else if (key === 'Space' || key === 'Enter') this._spaceEnter();
        else if (key === 'Escape') this._active = null;
        else return;
        event.preventDefault();
        event.stopPropagation();
    }

    private _onButtonClick(event: MouseEvent) {
        event.preventDefault();
        if (this._locked) return;
        this._active = this._open ? null : this._country;
    }

    /** Leaving the element (a click or Tab outside) closes the list. */
    private _onFocusOut(event: FocusEvent) {
        if (!this.renderRoot.contains(event.relatedTarget as Node | null)) this._active = null;
    }

    private _flag(code: SupportedCountryCode): TemplateResult | typeof nothing {
        return this.renderFlag ? html`<span aria-hidden="true" data-flag>${this.renderFlag(code)}</span>` : nothing;
    }

    private _renderCountryButton() {
        const open = this._open;
        const active = open && this._active ? optionId(this._active) : undefined;
        return html`<button
            aria-activedescendant=${active ?? nothing}
            aria-controls=${open ? MENU_ID : nothing}
            aria-disabled=${this._isDisabled ? 'true' : nothing}
            aria-expanded=${String(open)}
            aria-haspopup="listbox"
            aria-label=${`Country code, ${countryCodeData[this._country].name} +${getCountryCallingCode(this._country)}`}
            aria-owns=${open ? MENU_ID : nothing}
            aria-readonly=${this.readOnly ? 'true' : nothing}
            data-button
            data-country-button
            data-size="medium"
            data-variant="tertiary"
            name=${this.name ? `${this.name}-country-code` : nothing}
            role="combobox"
            type="button"
            ?disabled=${this._locked}
            @click=${this._onButtonClick}
            @keydown=${this._onButtonKeyDown}
        >
            ${this._flag(this._country)}
            <span aria-hidden="true">+${getCountryCallingCode(this._country)}</span>
            ${icon(arrowDown)}
            <span aria-hidden="true" data-touch-target></span>
        </button>`;
    }

    private _renderList() {
        if (!this._open) return nothing;
        const limit = Number(this.scrollLimit);
        const country = this._country;
        const { start, end } = this._rows();
        return html`<div
            aria-label="Select country code"
            data-ptrn-owner="input-phone"
            data-ptrn-utility="menu"
            id=${MENU_ID}
            popover="manual"
            role="listbox"
            style=${styleMap(
                limit > 0 && limit <= COUNTRIES_BY_NAME.length
                    ? { maxHeight: `calc((var(--usa-spacing-6) + var(--usa-spacing-05)) * ${limit})` }
                    : {},
            )}
            tabindex="-1"
            @mousedown=${(event: MouseEvent) => event.preventDefault()}
            @scroll=${this._onListScroll}
        >
            ${COUNTRIES_BY_NAME.slice(start, end).map((code, offset) => {
                const flag = this._flag(code);
                const index = start + offset;
                return html`<div
                    aria-posinset=${index + 1}
                    aria-selected=${String(code === country)}
                    aria-setsize=${COUNTRIES_BY_NAME.length}
                    data-action
                    data-ptrn="list-item"
                    id=${optionId(code)}
                    role="option"
                    tabindex="-1"
                    style=${styleMap({
                        marginBlockStart: index === start ? `${start * this._rowHeight}px` : undefined,
                        marginBlockEnd:
                            index === end - 1 ? `${(COUNTRIES_BY_NAME.length - end) * this._rowHeight}px` : undefined,
                    })}
                    ?data-active=${code === this._active}
                    @click=${() => this._choose(code)}
                >
                    ${flag === nothing ? nothing : html`<span data-leading>${flag}</span>`}
                    <span data-item-label><span data-text data-truncated>${countryCodeData[code].name}</span></span>
                    <span data-trailing>(+${getCountryCallingCode(code)})</span>
                </div>`;
            })}
        </div>`;
    }

    render() {
        const box = this._renderInputBox({
            type: 'text',
            autocomplete: this.autocomplete,
            clearable: true,
            owner: 'input-phone',
            fallbackLabel: 'Phone number input',
            leading: this.international ? this._renderCountryButton() : undefined,
        });
        return html`<div data-ptrn="input-phone" @focusout=${this._onFocusOut}>
                ${this._renderField(box)} ${this._renderList()}
            </div>
            ${keyed(
                this._announcements,
                html`<div aria-live="polite" data-sr-only role="alert">${this._announcement}</div>`,
            )}`;
    }
}

define('ptrn-input-phone', PtrnInputPhone);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-input-phone': PtrnInputPhone;
    }
}
