/**
 * The input mask of @ptrn/react (InputMask.tsx), for the elements built on the Input box: `ptrn-input`'s `mask` and
 * `ptrn-input-phone`'s country formatting. The two packages share no code, so this mirrors the React functions.
 */

/** The masks USWDS shows in its input mask demos, plus a payment card number. */
export type InputMaskPreset = 'alphanumeric' | 'card' | 'phone' | 'ssn' | 'zip';

/**
 * A mask of your own.
 *
 * - `template`: `9` is a digit, `A` a letter and `*` a letter or digit; any other character is written for the user, as
 *   the "-" in `999-99-9999`. Use letters other than `A` only as slots, never as literals. The unfilled part of the
 *   template shows in the field as underscores, as USWDS does.
 * - `format`: a function for a format a template cannot hold, such as a phone number that varies by country. It gets the
 *   text as typed and returns the text to show. Nothing shows for the unfilled part.
 */
export type InputMaskDefinition =
    | {
          format: (value: string) => string;
          /**
           * The characters the user can type, one at a time. Defaults to digits.
           *
           * @default /\d/
           */
          accept?: RegExp;
          /** The keyboard to offer on touch devices. */
          inputMode?: 'numeric' | 'tel' | 'text';
      }
    | {
          template: string;
          /** The keyboard to offer on touch devices. Defaults to `numeric` when the template takes only digits. */
          inputMode?: 'numeric' | 'tel' | 'text';
      };

/** A preset name or a mask of your own. */
export type InputMaskValue = InputMaskDefinition | InputMaskPreset;

/**
 * The presets, each with the template, the example USWDS gives in its hint and the pattern a valid value matches. Show
 * the example in the field's helper text: the mask shows the shape, the example shows what goes in it.
 */
export const INPUT_MASKS: Record<InputMaskPreset, { template: string; example: string; pattern: RegExp }> = {
    alphanumeric: {
        template: 'A9A 9A9',
        example: 'For example, A1B 2C3',
        pattern: /^[A-Za-z]\d[A-Za-z] \d[A-Za-z]\d$/,
    },
    card: {
        template: '9999 9999 9999 9999',
        example: 'For example, 4111 1111 1111 1111',
        pattern: /^\d{4} \d{4} \d{4} \d{4}$/,
    },
    phone: { template: '999-999-9999', example: 'For example, 123-456-7890', pattern: /^\d{3}-\d{3}-\d{4}$/ },
    ssn: {
        template: '999 99 9999',
        example: 'For example, 123 45 6789',
        pattern: /^(?!(000|666|9))\d{3} (?!00)\d{2} (?!0000)\d{4}$/,
    },
    zip: { template: '99999-9999', example: 'For example, 12345-6789', pattern: /^\d{5}(?:-\d{4})?$/ },
};

const SLOT: Record<string, RegExp> = { '9': /\d/, A: /[A-Za-z]/, '*': /[A-Za-z0-9]/ };
const isSlot = (char: string) => char in SLOT;

/** A mask resolved to what Input needs: how to format, which keys to let through, and what to draw. */
export type ResolvedInputMask = {
    /** Formats the text as typed. */
    format: (value: string) => string;
    /** Whether one typed character can go in the field. */
    accepts: (char: string) => boolean;
    /** The characters a value is made of; a change that leaves these alone (deleting a "-") is not formatted again. */
    significant: (value: string) => string;
    inputMode: 'numeric' | 'tel' | 'text';
    /** The template drawn with underscores, for the overlay; absent for a `format` mask. */
    placeholder?: string;
    maxLength?: number;
};

/** Fits text into a template: slots take the next character that fits, literals are written while text remains. */
export function applyMaskTemplate(value: string, template: string): string {
    const slots = [...template].filter(isSlot);
    const digitsOnly = slots.every((slot) => slot === '9');
    const raw = value.replace(digitsOnly ? /\D/g : /[^A-Za-z0-9]/g, '');

    let out = '';
    let index = 0;
    for (const char of template) {
        if (index >= raw.length) break;
        if (!isSlot(char)) {
            out += char;
            continue;
        }
        if (!SLOT[char].test(raw[index])) break;
        out += raw[index];
        index += 1;
    }
    return out;
}

/** Turns a preset or a definition into the functions Input uses. */
export function resolveInputMask(mask: InputMaskValue): ResolvedInputMask {
    const definition: InputMaskDefinition = typeof mask === 'string' ? { template: INPUT_MASKS[mask].template } : mask;

    if ('template' in definition) {
        const { template } = definition;
        const slots = [...template].filter(isSlot);
        const literals = new Set([...template].filter((char) => !isSlot(char)));
        const digitsOnly = slots.every((slot) => slot === '9');
        return {
            format: (value) => applyMaskTemplate(value, template),
            accepts: (char) => literals.has(char) || slots.some((slot) => SLOT[slot].test(char)),
            significant: (value) => value.replace(digitsOnly ? /\D/g : /[^A-Za-z0-9]/g, ''),
            inputMode: definition.inputMode ?? (digitsOnly ? 'numeric' : 'text'),
            placeholder: [...template].map((char) => (isSlot(char) ? '_' : char)).join(''),
            maxLength: template.length,
        };
    }

    const accept = definition.accept ?? /\d/;
    return {
        format: definition.format,
        accepts: (char) => accept.test(char),
        significant: (value) => [...value].filter((char) => accept.test(char)).join(''),
        inputMode: definition.inputMode ?? 'numeric',
    };
}

/**
 * The next value after the user edits a masked field: formatted, unless the edit only removed characters the mask
 * writes (a "-" or ")"), so Backspace over them is not undone.
 */
export function nextMaskedValue(mask: ResolvedInputMask, previous: string, next: string): string {
    if (mask.significant(previous) === mask.significant(next)) return next;
    return mask.format(next);
}

/**
 * Ignores a key that would type a character the mask does not take. Shortcuts (Ctrl, Cmd or Alt with a key) get
 * through, so text can still be pasted, copied and selected.
 */
export function filterMaskKey(mask: ResolvedInputMask, event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key.length === 1 && !mask.accepts(event.key)) event.preventDefault();
}

/** A `mask` attribute: a preset name, else a template of your own. */
export function maskFromAttribute(value: string | null | undefined): InputMaskValue | undefined {
    if (!value) return undefined;
    return value in INPUT_MASKS ? (value as InputMaskPreset) : { template: value };
}
