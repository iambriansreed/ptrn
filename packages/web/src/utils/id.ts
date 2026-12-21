let counter = 0;

/** A page-unique id for wiring aria relationships inside one shadow root. */
export function uniqueId(prefix: string) {
    counter += 1;
    return `${prefix}-${counter}`;
}

/** The id of an option's description, inside the shadow root of the option or of the group that renders it. */
export const OPTION_DESCRIPTION_ID = 'option-description';
