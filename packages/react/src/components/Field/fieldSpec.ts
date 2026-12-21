import { ComponentSpec, SpecPart } from '-/types/meta';

export type FieldSpecOptions = {
    /** The field, as its folder is named: `InputField`. */
    name: string;
    /** One sentence: what it is and what it does. */
    summary: string;
    /** The spec of the control it wraps. The keyboard, focus and target size are the control's own. */
    control: ComponentSpec;
    /** The element the label names, which the helper text describes and the error marks invalid. */
    controlPart: Omit<SpecPart, 'part'>;
    /** How the label reaches that element: through the label's `for`, or through aria-labelledby. */
    naming: string;
    /**
     * How the element points at the error alert. Most controls use aria-errormessage; TimePicker describes its group by
     * the alert instead.
     */
    errorReference?: 'aria-describedby' | 'aria-errormessage';
};

/**
 * The behavior specification of a generated field wrapper (`<Control>Field`): a Field around one control. What the
 * wrapper adds is the same for every control (the label, the helper text, the error, the required mark), so it is
 * written once here, and `rtl/fieldBehaviors.tsx` holds the tests every field registers for it. The keyboard, the focus
 * model and the target size are the control's, from its own spec.
 */
export function fieldSpec({
    name,
    summary,
    control,
    controlPart,
    naming,
    errorReference = 'aria-errormessage',
}: FieldSpecOptions): ComponentSpec {
    const pointsAtError =
        errorReference === 'aria-errormessage'
            ? 'aria-errormessage pointing at the alert'
            : 'aria-describedby pointing at the alert in place of the helper text';

    return {
        name,
        summary,
        anatomy: [
            { part: 'field', role: 'group', description: 'A Field wrapping the label, the control and its message.' },
            {
                part: 'label',
                description: 'The label, then " (Required)" when required, then labelTrailing, which is aria-hidden.',
            },
            { part: 'control', ...controlPart },
            {
                part: 'helper text',
                description: 'A paragraph that describes the control, shown when there is no error.',
            },
            { part: 'error', role: 'alert', description: 'An InlineAlert in place of the helper text.' },
        ],
        keyboard: control.keyboard,
        accessibility: {
            roles: `The ${control.name} inside a Field. ${control.accessibility.roles}`,
            labels: `${naming} " (Required)" is part of the name when required; labelTrailing is not. helperText describes the control through aria-describedby. errorMessage replaces it with an alert and marks the control aria-invalid with ${pointsAtError}.`,
            focus: control.accessibility.focus,
            ...(control.accessibility.targetSize ? { targetSize: control.accessibility.targetSize } : {}),
        },
        behaviors: [
            { id: 'labelled', description: 'The control is named by the label.' },
            {
                id: 'id',
                description:
                    "id goes to the control and the label's for points at it; without one, each field makes its own.",
            },
            { id: 'helper-text', description: 'helperText renders and describes the control.' },
            {
                id: 'error-message',
                description: `errorMessage replaces the helper text with an alert, and the control is aria-invalid with ${pointsAtError}.`,
            },
            { id: 'required', description: 'required adds " (Required)" to the label and so to the name.' },
            {
                id: 'label-trailing',
                description: 'labelTrailing shows after the label and is hidden from assistive technology.',
            },
            { id: 'axe-clean', description: 'Every preset passes axe-core, with an error too.' },
        ],
    };
}
