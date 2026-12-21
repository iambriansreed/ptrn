import './form.scss';
import { ReactNode } from 'react';
import { ElementProps } from '-/types/common';

export type FormProps = {
    /**
     * The fields and buttons of the form: Field, Fieldset or field components such as InputField, then a Button of type
     * submit.
     *
     * @required
     */
    children: ReactNode;
    /**
     * Widens the form from 320px to 480px, as USWDS's `usa-form--large` does, for address and name forms whose fields
     * need the room.
     *
     * @default false
     */
    large?: boolean;
    /** Groups the fields under a large legend, as the USWDS form templates do ("Mailing address", "Name"). */
    legend?: string;
    /**
     * A note before the fields on how required fields are marked. `true` shows the default text; a string replaces it.
     * Put it on a form that mixes required and optional fields.
     *
     * @type boolean
     *
     *   | string
     */
    requiredNote?: boolean | string;
};

export const DEFAULT_REQUIRED_NOTE = 'Fields marked (Required) must be filled in.';

/**
 * The layout of a form, after USWDS's `usa-form`: one column 320px wide (480px with `large`), even spacing between
 * fields, room above the submit button, and an optional legend and note on required fields. It is a native `<form>` and
 * takes its attributes (`onSubmit`, `action`, `noValidate`). It draws no fields itself: put Field and Fieldset, or
 * field components such as InputField and PasswordField, inside.
 *
 * @example
 *     import { Form } from '@ptrn/react/Form';
 *
 *     () => {
 *         const [email, setEmail] = useState('');
 *         const [password, setPassword] = useState('');
 *
 *         return (
 *             <Form legend="Access your account" onSubmit={(event) => event.preventDefault()}>
 *                 <InputField
 *                     autoComplete="email"
 *                     label="Email address"
 *                     name="email"
 *                     onChange={setEmail}
 *                     required
 *                     value={email}
 *                 />
 *                 <PasswordField label="Password" name="password" onChange={setPassword} required value={password} />
 *                 <Button label="Sign in" type="submit" />
 *             </Form>
 *         );
 *     };
 *
 * @uswds Form
 * @name Form
 * @phase Utility
 */
export function Form({ children, large = false, legend, requiredNote, ...props }: ElementProps<FormProps, 'form'>) {
    const note = requiredNote === true ? DEFAULT_REQUIRED_NOTE : requiredNote || undefined;
    const body = (
        <>
            {note && <p data-form-note>{note}</p>}
            {children}
        </>
    );

    return (
        <form {...props} data-large={large || undefined} data-ptrn-utility="form">
            {legend ? (
                <fieldset data-form-fieldset>
                    <legend data-form-legend>{legend}</legend>
                    {body}
                </fieldset>
            ) : (
                body
            )}
        </form>
    );
}
