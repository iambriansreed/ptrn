import { ReactElement } from 'react';
import { FieldProps } from '-/components/Field';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { BehaviorTests } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

/** The label every field suite renders, so `control` can find the element by the name it gives. */
export const FIELD_LABEL = 'Example field label';

/** A name that starts with the label: some controls add to it (Select its value, OTPInput the digit). */
export const FIELD_NAME = new RegExp(`^${FIELD_LABEL}`);

export type FieldTestProps = Partial<Pick<FieldProps, 'errorMessage' | 'helperText' | 'labelTrailing' | 'required'>> & {
    id?: string;
};

/**
 * The tests for the behaviors `components/Field/fieldSpec.ts` lists, which every generated field wrapper
 * (`<Control>Field`) shares. Register them in the field's suite with `describeBehaviors(spec, fieldBehaviors(...))`.
 *
 * @param options.renderField Renders the field labelled `FIELD_LABEL`, with the props given.
 * @param options.control The element the label names, found by its role and a name matching `FIELD_NAME`.
 * @param options.presets The field's example presets, rendered, for the axe check.
 * @param options.errorReference How the control points at the error alert, as its spec says.
 */
export function fieldBehaviors({
    renderField,
    control,
    presets,
    errorReference = 'aria-errormessage',
}: {
    renderField: (props: FieldTestProps) => ReactElement;
    control: () => HTMLElement;
    presets: ReactElement[];
    errorReference?: 'aria-describedby' | 'aria-errormessage';
}): BehaviorTests {
    const label = () => document.querySelector('label[data-field-label]') as HTMLLabelElement;

    return {
        labelled: () => {
            render(renderField({}));

            expect(control()).toHaveAccessibleName(FIELD_NAME);
        },
        id: () => {
            const { unmount } = render(renderField({ id: 'custom-id' }));

            expect(label()).toHaveAttribute('for', 'custom-id');
            expect(document.getElementById('custom-id')).toBeInTheDocument();
            unmount();

            render(
                <>
                    {renderField({})}
                    {renderField({})}
                </>,
            );
            const ids = [...document.querySelectorAll('label[data-field-label]')].map((l) => l.getAttribute('for'));
            expect(ids[0]).toBeTruthy();
            expect(ids[0]).not.toBe(ids[1]);
            ids.forEach((id) => expect(document.getElementById(id ?? '')).toBeInTheDocument());
        },
        'helper-text': () => {
            render(renderField({ helperText: 'Helpful text' }));

            expect(screen.getByText('Helpful text')).toBeInTheDocument();
            expect(control()).toHaveAccessibleDescription('Helpful text');
        },
        'error-message': () => {
            render(renderField({ errorMessage: 'Something is wrong', helperText: 'Helpful text' }));

            const alert = screen.getByRole('alert');
            expect(alert).toHaveTextContent('Something is wrong');
            expect(screen.queryByText('Helpful text')).not.toBeInTheDocument();
            expect(control()).toHaveAttribute('aria-invalid', 'true');
            if (errorReference === 'aria-errormessage') {
                expect(control()).toHaveAttribute('aria-errormessage', alert.id);
            } else {
                expect(control()).toHaveAccessibleDescription('Something is wrong');
            }
            // The helper text is gone, so nothing may still point at it.
            for (const id of control().getAttribute('aria-describedby')?.split(/\s+/) ?? []) {
                expect(document.getElementById(id)).toBeInTheDocument();
            }
        },
        required: () => {
            render(renderField({ required: true }));

            expect(control()).toHaveAccessibleName(new RegExp(`^${FIELD_LABEL} \\(Required\\)`));
        },
        'label-trailing': () => {
            render(renderField({ labelTrailing: 'Optional' }));

            expect(screen.getByText('Optional')).toHaveAttribute('aria-hidden', 'true');
            expect(control()).not.toHaveAccessibleName(/Optional/);
        },
        'axe-clean': async () => {
            for (const preset of presets) await hasNoBasicA11yIssues(preset)();
            await hasNoBasicA11yIssues(renderField({ errorMessage: 'Something is wrong' }))();
        },
    };
}
