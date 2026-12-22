import chevronLeft from '@ptrn/icons/ChevronLeft.svg';
import chevronRight from '@ptrn/icons/ChevronRight.svg';
import doubleLeft from '@ptrn/icons/NavigateFarBefore.svg';
import doubleRight from '@ptrn/icons/NavigateFarNext.svg';
import { LitElement, html, nothing, type PropertyValues } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import { uniqueId } from '../../utils/id';
import { hideTooltip, showTooltip, tooltip } from '../../utils/private-tooltip';
import { keyName } from '../../utils/keys';
import styles from './calendar.scss';
import {
    addDays,
    addMonths,
    addYears,
    formatIdDate,
    formatIsoDate,
    formatLongDate,
    formatMonthYear,
    isSameDay,
    monthWeeks,
    parseIsoDate,
    startOfToday,
} from './dates';

export type CalendarChangeDetail = { value: string; date: Date };

const icon = (svg: string) => unsafeSVG(svg.replace('<svg ', '<svg aria-hidden="true" width="24" '));

const WEEKDAYS = [
    ['Sun', 'Sunday'],
    ['Mon', 'Monday'],
    ['Tue', 'Tuesday'],
    ['Wed', 'Wednesday'],
    ['Thu', 'Thursday'],
    ['Fri', 'Friday'],
    ['Sat', 'Saturday'],
];

type NavButton = { label: string; icon: ReturnType<typeof unsafeSVG>; move: (date: Date) => Date };

const NAVIGATION: Record<'previousYear' | 'previousMonth' | 'nextMonth' | 'nextYear', NavButton> = {
    previousYear: { label: 'Previous year', icon: icon(doubleLeft), move: (date) => addYears(date, -1) },
    previousMonth: { label: 'Previous month', icon: icon(chevronLeft), move: (date) => addMonths(date, -1) },
    nextMonth: { label: 'Next month', icon: icon(chevronRight), move: (date) => addMonths(date, 1) },
    nextYear: { label: 'Next year', icon: icon(doubleRight), move: (date) => addYears(date, 1) },
};

const sameDate = (a: Date | undefined, b: Date | undefined) => (a && b ? isSameDay(a, b) : a === b);

/**
 * Allows customers to select the date, month, and year: a month of days in a grid, with buttons that move the month and
 * the year.
 *
 * The grid is a table with role grid, named by the month title, with a column header per weekday and a cell per day
 * named by its full date ("10 June 2024"). The day matching `value` is selected (`aria-selected`). The active day,
 * where the keys move, is the only day in the Tab order: it starts at the value, or today without one, and moves to a
 * value set later without taking focus. The arrow keys move it by a day or a week, Home and End to the ends of the
 * week, PageUp and PageDown by a month, and Enter or Space choose it. The navigation buttons move the view and the
 * active day without choosing a date.
 *
 * Choosing a day sets `value` and fires `ptrn-change`.
 *
 * How the React props carry over:
 *
 * | React       | Web Component          | Note                                                             |
 * | ----------- | ---------------------- | ---------------------------------------------------------------- |
 * | `value`     | `value` attribute      | `yyyy-mm-dd`, as on a date input; `valueAsDate` takes a `Date`.  |
 * | `onChange`  | `ptrn-change` event    | `detail.value` and `detail.date`. The element also sets `value`. |
 * | `focusTrap` | `focus-trap` attribute | Focuses the active day on load; Tab cycles inside.               |
 * | `id`        | `id` attribute         | Day ids end in their date as `MM-dd-yyyy`.                       |
 *
 * @fires {CustomEvent<{ value: string; date: Date }>} ptrn-change - When the user chooses a day, with the day as
 *   `yyyy-mm-dd` and as a `Date`.
 * @element ptrn-calendar
 */
export class PtrnCalendar extends LitElement {
    static properties = {
        value: { type: String, reflect: true },
        label: { type: String },
        focusTrap: { type: Boolean, attribute: 'focus-trap' },
        min: { type: String },
        max: { type: String },
        rangeStart: { type: String, attribute: 'range-start' },
        rangeEnd: { type: String, attribute: 'range-end' },
        _active: { state: true },
    };

    static styles = styles;

    /** The selected date as `yyyy-mm-dd`. The calendar opens on its month and moves there when it changes. */
    declare value: string;
    /** What the calendar is for, read before the month: "Pick-up date, December 2026". */
    declare label: string;
    /** Focuses the active day when the calendar loads and keeps Tab inside it, for use in a popup. */
    declare focusTrap: boolean;
    /** The earliest day that can be chosen, `yyyy-mm-dd`. Earlier days show as unavailable and do nothing. */
    declare min: string;
    /** The latest day that can be chosen, `yyyy-mm-dd`. Later days show as unavailable and do nothing. */
    declare max: string;
    /** The first day of a highlighted span, `yyyy-mm-dd`, as `ptrn-date-picker-range` sets it. */
    declare rangeStart: string;
    /** The last day of a highlighted span, `yyyy-mm-dd`. */
    declare rangeEnd: string;
    declare _active: Date;

    private _shown: Date | undefined;
    private _focusActive = false;
    private readonly _generatedId = uniqueId('ptrn-calendar');

    constructor() {
        super();
        this.value = '';
        this.label = '';
        this.focusTrap = false;
        this.min = '';
        this.max = '';
        this.rangeStart = '';
        this.rangeEnd = '';
        this._active = startOfToday();
    }

    /** Whether the day is before `min` or after `max`. */
    private _isUnavailable(date: Date) {
        const min = parseIsoDate(this.min);
        const max = parseIsoDate(this.max);
        return (!!min && date < min) || (!!max && date > max);
    }

    /** The selected date as a `Date`, or null without a valid one. */
    get valueAsDate(): Date | null {
        return parseIsoDate(this.value) ?? null;
    }

    set valueAsDate(date: Date | null) {
        this.value = date && !Number.isNaN(date.getTime()) ? formatIsoDate(date) : '';
    }

    private get _baseId() {
        return this.id || this._generatedId;
    }

    protected willUpdate(changed: PropertyValues<this>) {
        if (!this.hasUpdated) {
            const value = parseIsoDate(this.value);
            this._shown = value;
            this._active = value ?? this._openingDay();
            this._focusActive = this.focusTrap;
            return;
        }
        // A value that changes moves the active day, and so the view, to it; one of the same day does not, so a parent
        // that sets the value again does not undo the user's navigation.
        if (changed.has('value')) {
            const value = parseIsoDate(this.value);
            if (!sameDate(value, this._shown)) {
                this._shown = value;
                if (value) this._active = value;
            }
        }
    }

    /** Today, or the nearest day that can be chosen when today cannot. */
    private _openingDay() {
        const today = startOfToday();
        const min = parseIsoDate(this.min);
        const max = parseIsoDate(this.max);
        if (min && today < min) return min;
        if (max && today > max) return max;
        return today;
    }

    protected updated() {
        if (!this._focusActive) return;
        this._focusActive = false;
        this.renderRoot.querySelector<HTMLElement>('tbody td[tabindex="0"]')?.focus({ preventScroll: true });
    }

    private _moveActive(date: Date, focus: boolean) {
        this._active = date;
        this._focusActive = focus;
    }

    private _choose(date: Date) {
        if (this._isUnavailable(date)) return;
        this.value = formatIsoDate(date);
        emit<CalendarChangeDetail>(this, 'ptrn-change', { value: this.value, date });
    }

    private _onGridKeyDown = {
        handleEvent: (event: KeyboardEvent) => {
            if (this.focusTrap && keyName(event) === 'Tab' && !event.shiftKey) {
                event.preventDefault();
                event.stopPropagation();
                this.renderRoot.querySelector<HTMLElement>('[data-header] button')?.focus();
                return;
            }
            if (event.shiftKey) return;
            const active = this._active;
            const week = monthWeeks(active).find((days) => days.some((day) => isSameDay(day, active)));
            let next: Date | undefined;
            switch (keyName(event)) {
                case 'ArrowDown':
                    next = addDays(active, 7);
                    break;
                case 'ArrowUp':
                    next = addDays(active, -7);
                    break;
                case 'ArrowLeft':
                    next = addDays(active, -1);
                    break;
                case 'ArrowRight':
                    next = addDays(active, 1);
                    break;
                case 'Home':
                    next = week?.[0];
                    if (next && isSameDay(next, active)) next = undefined;
                    break;
                case 'End':
                    next = week?.[6];
                    if (next && isSameDay(next, active)) next = undefined;
                    break;
                case 'PageDown':
                    next = addMonths(active, 1);
                    break;
                case 'PageUp':
                    next = addMonths(active, -1);
                    break;
                case 'Enter':
                case 'Space': {
                    const target = event.target as HTMLElement;
                    if (target.nodeName === 'TD') target.click();
                    break;
                }
                default:
                    return;
            }
            // As in React, a handled key stops here, even Home on a Sunday.
            event.preventDefault();
            event.stopPropagation();
            if (next) this._moveActive(next, true);
        },
        capture: true,
    };

    private _tip(id: string) {
        // By id lookup rather than a selector: the id starts with the element's own id, which may not be a valid one.
        return (this.renderRoot as ShadowRoot).getElementById(id);
    }

    private _navButton(key: keyof typeof NAVIGATION) {
        const { label, icon: svg, move } = NAVIGATION[key];
        const tipId = `${this._baseId}-${key}-tooltip`;
        const show = (event: Event) => showTooltip(event.currentTarget as Element, this._tip(tipId));
        const hide = () => hideTooltip(this._tip(tipId));
        const onKeyDown = (event: KeyboardEvent) => {
            // In a trap, Shift+Tab from the first button returns to the active day.
            if (key === 'previousYear' && this.focusTrap && keyName(event) === 'Tab' && event.shiftKey) {
                event.preventDefault();
                event.stopPropagation();
                this._focusActive = true;
                this.requestUpdate();
            }
        };
        return html`<button
                aria-label=${label}
                data-size="large"
                data-variant="tertiary"
                type="button"
                @blur=${hide}
                @click=${() => this._moveActive(move(this._active), false)}
                @focus=${show}
                @keydown=${onKeyDown}
                @mouseenter=${show}
                @mouseleave=${hide}
            >
                <span aria-hidden="true" data-button-icon>${svg}</span
                ><span aria-hidden="true" data-touch-target></span>
            </button>
            ${tooltip(tipId, label)}`;
    }

    private _day(date: Date, value: Date | undefined) {
        const active = isSameDay(date, this._active);
        const selected = !!value && isSameDay(date, value);
        const unavailable = this._isUnavailable(date);
        const start = parseIsoDate(this.rangeStart);
        const end = parseIsoDate(this.rangeEnd);
        const inRange = !!start && !!end && date >= start && date <= end;
        return html`<td
            aria-disabled=${unavailable ? 'true' : nothing}
            aria-label=${formatLongDate(date)}
            aria-selected=${selected ? 'true' : nothing}
            ?data-disabled=${unavailable}
            ?data-in-range=${inRange}
            ?data-range-end=${!!end && isSameDay(date, end)}
            ?data-range-start=${!!start && isSameDay(date, start)}
            ?data-selected=${selected}
            id=${`${this._baseId}-option-${formatIdDate(date)}`}
            role=${active ? 'gridcell' : nothing}
            tabindex=${active ? 0 : -1}
            @click=${() => this._choose(date)}
        >
            ${date.getDate()}
        </td>`;
    }

    render() {
        const value = parseIsoDate(this.value);
        const baseId = this._baseId;
        const titleId = `${baseId}-title`;

        return html`
            <div data-ptrn="calendar" id=${baseId}>
                <div data-header>
                    ${this._navButton('previousYear')} ${this._navButton('previousMonth')}
                    <span data-title id=${titleId}>${formatMonthYear(this._active)}</span>
                    ${this._navButton('nextMonth')} ${this._navButton('nextYear')}
                </div>
                ${this.label ? html`<span data-sr-only id=${`${baseId}-label`}>${this.label}</span>` : nothing}
                <table aria-labelledby=${this.label ? `${baseId}-label ${titleId}` : titleId} role="grid">
                    <thead>
                        <tr>
                            ${WEEKDAYS.map(([short, long]) => html`<th abbr=${long} scope="col">${short}</th>`)}
                        </tr>
                    </thead>
                    <tbody id=${`${baseId}-grid`} @keydown=${this._onGridKeyDown}>
                        ${monthWeeks(this._active).map(
                            (week) =>
                                html`<tr>
                                    ${week.map((date) => this._day(date, value))}
                                </tr>`,
                        )}
                    </tbody>
                </table>
            </div>
        `;
    }
}

define('ptrn-calendar', PtrnCalendar);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-calendar': PtrnCalendar;
    }
}
