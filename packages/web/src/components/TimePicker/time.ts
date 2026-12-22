/** The time arithmetic of the React TimePicker (`packages/react/src/components/TimePicker/utils.ts` and `Segment.tsx`). */

export type Meridiem = 'AM' | 'PM';
export type Segment = 'hours' | 'meridiem' | 'minutes';

export const HOUR_OPTIONS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
export const MINUTE_OPTIONS = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
export const MERIDIEM_OPTIONS: Meridiem[] = ['AM', 'PM'];

export const BOUNDS = { hours: { min: 1, max: 12 }, minutes: { min: 0, max: 59 } } as const;
/** What a segment shows while its part is missing: every segment of an empty value. */
export const PLACEHOLDER = '--';

/** A number kept within `min` and `max`; past an end it wraps to the other end with `rollover`, or stops there. */
export function bound(
    value: number | string | undefined,
    { min, max }: { min: number; max: number },
    rollover = false,
) {
    const parsed = typeof value === 'number' ? value : parseInt(String(value), 10);
    if (Number.isNaN(parsed)) return min;
    if (parsed > max) return rollover ? min : max;
    if (parsed < min) return rollover ? max : min;
    return parsed;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** A 24-hour "HH:mm" value as the 12-hour parts the segments show; empty or not a time, every part is undefined. */
export function valueToParts(value: string): {
    hours: string | undefined;
    minutes: string | undefined;
    meridiem: Meridiem | undefined;
} {
    const match = /^(\d{1,2}):(\d{1,2})$/.exec(value);
    const hours24 = match ? Number(match[1]) : NaN;
    const minutes = match ? Number(match[2]) : NaN;
    if (!match || hours24 > 23 || minutes > 59) {
        return { hours: undefined, minutes: undefined, meridiem: undefined };
    }
    return {
        hours: pad(hours24 % 12 || 12),
        minutes: pad(minutes),
        meridiem: (hours24 < 12 ? 'AM' : 'PM') as Meridiem,
    };
}

/** The 12-hour parts as a 24-hour "HH:mm" value, or '' while the hours or the minutes are missing. */
export function partsToValue(hours: string | undefined, minutes: string | undefined, meridiem: Meridiem) {
    if (hours === undefined || minutes === undefined) return '';
    let hours24 = Number(hours);
    if (meridiem === 'PM' && hours24 < 12) hours24 += 12;
    else if (meridiem === 'AM' && hours24 === 12) hours24 = 0;
    return `${pad(hours24)}:${pad(Number(minutes))}`;
}

/** What a segment shows for its part: `--` while it is missing. */
export function segmentText(kind: Segment, part: string | undefined) {
    if (!part) return PLACEHOLDER;
    if (kind === 'meridiem') return part;
    return pad(bound(part, BOUNDS[kind], true));
}

/**
 * A whole time read from text that arrived at once, as paste and dictation send it: "22:30", "10:30 PM", "1030pm", "3
 * p.m.". Returns the HH:mm value, or undefined when the text is not a whole time (a lone "3" or "30" is a digit to type
 * into the segment).
 */
export function parseTimeText(text: string): string | undefined {
    const match = /^\s*(\d{1,2})(?:[:.\s]?(\d{2}))?\s*(?:([ap])\.?\s*m?\.?)?\s*$/i.exec(text);
    if (!match) return undefined;

    const [, hoursText, minutesText, meridiem] = match;
    if (minutesText === undefined && !meridiem) return undefined;

    let hours = Number(hoursText);
    const minutes = Number(minutesText ?? 0);
    if (minutes > 59) return undefined;

    if (meridiem) {
        if (hours < 1 || hours > 12) return undefined;
        hours = (hours % 12) + (meridiem.toLowerCase() === 'p' ? 12 : 0);
    } else if (hours > 23) return undefined;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
