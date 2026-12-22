import { format, isValid, parse } from 'date-fns';

export const MINUTE_OPTIONS = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
export const HOUR_OPTIONS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
export const MERIDIEM_OPTIONS = ['AM', 'PM'];

export type Meridiem = 'AM' | 'PM';

export function stringValueToParts(timeString: string) {
    // Parse the 24-hour time string into a Date object
    // 'HH:mm' is the format for 24-hour time (e.g., '14:30')
    // new Date() provides a base date for parsing, which is necessary
    // but the date part won't affect the time parsing here.

    const dateObj = parse(timeString, 'HH:mm', new Date());

    const isValidDate = isValid(dateObj);

    // Extract hours, minutes, and AM/PM using format
    return {
        hours: isValidDate ? format(dateObj, 'hh') : undefined,
        minutes: isValidDate ? format(dateObj, 'mm') : undefined,
        meridiem: isValidDate ? (format(dateObj, 'a') as Meridiem) : 'AM',
        str: timeString,
    };
}

export function partsToStringValue(hours: string | undefined, minutes: string | undefined, meridiem: Meridiem): string {
    if (typeof hours === 'undefined' || typeof minutes === 'undefined') {
        return '';
    }

    const minutesNumber = Number(minutes);

    let hours24 = Number(hours);
    if (meridiem === 'PM' && hours24 < 12) {
        hours24 += 12;
    } else if (meridiem === 'AM' && hours24 === 12) {
        hours24 = 0;
    }

    // Format the date object back to a 24-hour time string
    return `${hours24.toString().padStart(2, '0')}:${minutesNumber.toString().padStart(2, '0')}`;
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

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}
