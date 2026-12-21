import { createContext, useContext } from 'react';
import { labelledById } from './utils';

/**
 * The controlId of the Field around a control. Field provides it so a control can tell that the visible label is its
 * own.
 *
 * Kept out of Field.tsx so a control can read it without importing the Field component and its stylesheet.
 */
export const FieldControlIdContext = createContext<string | undefined>(undefined);

/**
 * The id of the visible label of the Field around a control, when that Field's controlId is the control's id. Undefined
 * outside a Field, or inside one that labels another control.
 *
 * A native input is named by the label's htmlFor on its own. A control that is not, such as a combobox button whose
 * name also carries its value or a group, uses this id in aria-labelledby, and a control that defaults an aria-label
 * leaves the default out, since aria-label would win over the label.
 */
export function useFieldLabelId(id: string | undefined): string | undefined {
    const controlId = useContext(FieldControlIdContext);
    return id && controlId === id ? labelledById(id) : undefined;
}

/** What the Field around a control says about it: the ids of its helper text and its error, when it shows them. */
export type FieldAria = { describedBy?: string; errorMessage?: string };

/** The helper text and error ids of the Field around a control. Field provides them with FieldControlIdContext. */
export const FieldAriaContext = createContext<FieldAria>({});

/**
 * A control's aria-describedby, aria-errormessage and invalid state, with the Field's helper text and error added when
 * the control sits in a Field whose controlId is its id. The *Field components pass these themselves; this is what
 * links them for a control placed in a bare Field. An id given both ways is listed once.
 */
export function useFieldAria(
    id: string | undefined,
    own: { describedBy?: string; errorMessage?: string; invalid?: boolean },
): { describedBy?: string; errorMessage?: string; invalid?: boolean } {
    const controlId = useContext(FieldControlIdContext);
    const field = useContext(FieldAriaContext);
    if (!id || controlId !== id) return own;
    const describedBy = [
        ...new Set([...(own.describedBy?.split(' ') ?? []), ...(field.describedBy?.split(' ') ?? [])]),
    ]
        .filter(Boolean)
        .join(' ');
    return {
        describedBy: describedBy || undefined,
        errorMessage: own.errorMessage || field.errorMessage,
        invalid: own.invalid || !!field.errorMessage,
    };
}
