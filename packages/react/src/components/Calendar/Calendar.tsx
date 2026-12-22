import './calendar.scss';
import { SvgChevronLeft } from '@ptrn/icons/ChevronLeft';
import { SvgChevronRight } from '@ptrn/icons/ChevronRight';
import { SvgNavigateFarBefore } from '@ptrn/icons/NavigateFarBefore';
import { SvgNavigateFarNext } from '@ptrn/icons/NavigateFarNext';
import {
    addMonths,
    addYears,
    eachDayOfInterval,
    endOfMonth,
    endOfWeek,
    format,
    isAfter,
    isBefore,
    isSameDay,
    isValid,
    startOfDay,
    startOfMonth,
    startOfToday,
    startOfWeek,
} from 'date-fns';
import { useMemo, useRef, useState } from 'react';
import { useKeyDownCaptures, optionIdGenerator } from './utils';
import { Button } from '-/components/Button';
import { useId } from '-/hooks/useId';
import { getEventCode } from '-/utils/handleKeyDown';

export type CalendarProps = {
    /**
     * The currently selected date. The calendar opens on its month and moves there when it changes; without a valid
     * date nothing is selected and the calendar opens on today.
     *
     * @type Date
     */
    value: Date | undefined;
    /** Fires when the date changes with the new date */
    onChange: (newDate: Date) => void;
    /**
     * When true, keyboard focus is trapped within the calendar component on initial render.
     *
     * Only applicable if the Calendar is used in a popover like in DatePicker.
     *
     * @default false
     */
    focusTrap?: boolean;
    /** The id of the calendar component. */
    id?: string;
    /**
     * What the calendar is for, read before the month: "Pick-up date, December 2026". Without it the grid is named by
     * the month alone, which is enough only when the purpose is plain from the page.
     */
    label?: string;
    /**
     * The earliest day that can be chosen. Earlier days stay in the grid but are marked unavailable and do nothing.
     *
     * @type Date
     */
    minDate?: Date;
    /**
     * The latest day that can be chosen. Later days stay in the grid but are marked unavailable and do nothing.
     *
     * @type Date
     */
    maxDate?: Date;
    /**
     * Highlights a span of days, as DatePickerRange does for the dates between its start and end. Either end can be
     * left out while the user is still choosing.
     *
     * @type {start?: Date; end?: Date}
     */
    range?: { start?: Date; end?: Date };
};

const validDay = (date: Date | undefined) => (date && isValid(date) ? startOfDay(date) : undefined);

/**
 * Allows customers to select the date, month, and year.
 *
 * @example
 *     import { Calendar } from '@ptrn/react/Calendar';
 *
 *     () => {
 *         const [date, setDate] = useState<Date>();
 *
 *         return <Calendar label="Pick-up date" onChange={setDate} value={date} />;
 *     };
 *
 * @name Calendar
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Date picker, Date range picker
 */
export function Calendar({
    id,
    label: gridLabel,
    value: valueProp,
    onChange,
    focusTrap = false,
    minDate: minDateProp,
    maxDate: maxDateProp,
    range,
}: CalendarProps) {
    const minDate = validDay(minDateProp);
    const maxDate = validDay(maxDateProp);
    const rangeStart = validDay(range?.start);
    const rangeEnd = validDay(range?.end);
    const isUnavailable = (date: Date) =>
        (!!minDate && isBefore(date, minDate)) || (!!maxDate && isAfter(date, maxDate));
    const isInRange = (date: Date) =>
        !!rangeStart && !!rangeEnd && !isBefore(date, rangeStart) && !isAfter(date, rangeEnd);
    const baseId = useId(id);
    const gridId = `${baseId}-grid`;
    const titleId = `${baseId}-title`;
    const generateOptionId = useMemo(() => optionIdGenerator(baseId), [baseId]);

    const firstButtonRef = useRef<HTMLButtonElement | null>(null);
    const lastButtonRef = useRef<HTMLButtonElement | null>(null);
    const gridRef = useRef<HTMLTableSectionElement | null>(null);

    const value = valueProp && isValid(valueProp) ? valueProp : undefined;

    // The active day is where the keys move and the only day in the Tab order; it is not the selection.
    // Without a value it opens on today, or on the nearest day that can be chosen when today cannot.
    const [activeDate, setActiveDate] = useState<Date>(() => {
        if (value) return value;
        const today = startOfToday();
        if (minDate && isBefore(today, minDate)) return minDate;
        if (maxDate && isAfter(today, maxDate)) return maxDate;
        return today;
    });

    // A value that changes after mount moves the active day, and so the view, to it. A new Date of the same day does
    // not, so a parent that rebuilds the Date on every render does not undo the user's navigation.
    const [shownValue, setShownValue] = useState(value);
    if (!isSameDate(value, shownValue)) {
        setShownValue(value);
        if (value) setActiveDate(value);
    }

    const rows = useMemo(
        () =>
            // generate all days to be shown in the month view
            eachDayOfInterval({
                start: startOfWeek(startOfMonth(activeDate)!, { weekStartsOn: 0 }),
                end: endOfWeek(endOfMonth(activeDate!), { weekStartsOn: 0 }),
            })
                // create groups of 7 for each week
                .reduce<Date[][]>((row, item) => {
                    const previousRow = row[row.length - 1];
                    if (row.length === 0 || previousRow.length === 7) return [...row, [item]];
                    previousRow.push(item);
                    return row;
                }, []),
        [activeDate],
    );

    const [focusDay, setFocusDay] = useState<boolean>(focusTrap);

    const { handleKeyDownCapture } = useKeyDownCaptures({
        activeDate,
        setActiveDate,
        rows,
        focusActiveDay: () => setFocusDay(true),
    });

    return (
        <div data-ptrn="calendar" id={baseId}>
            <div data-header>
                <Button
                    icon={<SvgNavigateFarBefore />}
                    iconOnly={true}
                    innerRef={(node) => (firstButtonRef.current = node)}
                    label="Previous year"
                    onClick={() => setActiveDate(addYears(activeDate, -1))}
                    onKeyDown={(event: React.KeyboardEvent) => {
                        if (focusTrap && getEventCode(event) === 'Shift+Tab') {
                            event.preventDefault();
                            event.stopPropagation();
                            setFocusDay(true);
                        }
                    }}
                    size="large"
                    variant="tertiary"
                />
                <Button
                    icon={<SvgChevronLeft />}
                    iconOnly={true}
                    label="Previous month"
                    onClick={() => setActiveDate(addMonths(activeDate, -1))}
                    size="large"
                    variant="tertiary"
                />
                <span data-title id={titleId}>
                    {format(activeDate, 'MMMM yyyy')}
                </span>
                <Button
                    icon={<SvgChevronRight />}
                    iconOnly={true}
                    label="Next month"
                    onClick={() => setActiveDate(addMonths(activeDate, 1))}
                    size="large"
                    variant="tertiary"
                />
                <Button
                    icon={<SvgNavigateFarNext />}
                    iconOnly={true}
                    innerRef={(node) => (lastButtonRef.current = node)}
                    label="Next year"
                    onClick={() => setActiveDate(addYears(activeDate, 1))}
                    size="large"
                    variant="tertiary"
                />
            </div>
            {/* The month title names the grid, so assistive technology reads the month before the days. */}
            {gridLabel && (
                <span data-sr-only id={`${baseId}-label`}>
                    {gridLabel}
                </span>
            )}
            <table aria-labelledby={gridLabel ? `${baseId}-label ${titleId}` : titleId} role="grid">
                <thead>
                    <tr>
                        <th abbr="Sunday" scope="col">
                            Sun
                        </th>
                        <th abbr="Monday" scope="col">
                            Mon
                        </th>
                        <th abbr="Tuesday" scope="col">
                            Tue
                        </th>
                        <th abbr="Wednesday" scope="col">
                            Wed
                        </th>
                        <th abbr="Thursday" scope="col">
                            Thu
                        </th>
                        <th abbr="Friday" scope="col">
                            Fri
                        </th>
                        <th abbr="Saturday" scope="col">
                            Sat
                        </th>
                    </tr>
                </thead>
                <tbody
                    id={gridId}
                    onKeyDownCapture={(event) => {
                        handleKeyDownCapture(event);
                        if (focusTrap && getEventCode(event) === 'Tab') {
                            event.preventDefault();
                            event.stopPropagation();
                            firstButtonRef.current?.focus();
                        }
                    }}
                    ref={(node) => {
                        gridRef.current = node;
                    }}
                >
                    {rows.map((week) => (
                        <tr key={`week${week[0].toString()}`}>
                            {week.map((date) => {
                                const label = format(date, 'd');
                                const optionId = generateOptionId(date);
                                const isActive = isSameDay(date, activeDate);
                                const isSelected = !!value && isSameDay(date, value);
                                const unavailable = isUnavailable(date);
                                return (
                                    <td
                                        aria-disabled={unavailable || undefined}
                                        aria-label={format(date, 'd MMMM yyyy')}
                                        aria-selected={isSelected || undefined}
                                        data-disabled={unavailable || undefined}
                                        data-in-range={isInRange(date) || undefined}
                                        data-range-end={(!!rangeEnd && isSameDay(date, rangeEnd)) || undefined}
                                        data-range-start={(!!rangeStart && isSameDay(date, rangeStart)) || undefined}
                                        data-selected={isSelected || undefined}
                                        id={optionId}
                                        key={date.toString()}
                                        onClick={() => {
                                            if (!unavailable) onChange(date);
                                        }}
                                        ref={(node) => {
                                            if (!focusDay || !isActive || !node) return;
                                            setTimeout(() => {
                                                node.focus({ preventScroll: true });
                                            }, 0);
                                            setFocusDay(false);
                                        }}
                                        role={isActive ? 'gridcell' : undefined}
                                        tabIndex={isActive ? 0 : -1}
                                    >
                                        {label}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

const isSameDate = (a: Date | undefined, b: Date | undefined) => (a && b ? isSameDay(a, b) : a === b);
