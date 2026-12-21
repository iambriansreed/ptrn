import './password.scss';
import { useState } from 'react';
import { Button } from '-/components/Button';
import { Input, InputProps } from '-/components/Input';
import { useId } from '-/hooks/useId';
import { FieldControlProps } from '-/types/common';

export type PasswordProps = FieldControlProps &
    Pick<InputProps, 'containerRef' | 'inputProps' | 'inputRef' | 'requirements' | 'requirementsHeading' | 'size'> & {
        /**
         * The autocomplete attribute of the input, so the browser can offer the user's saved password. Pass
         * `new-password` on a sign-up or change-password form, where the browser suggests a new one instead.
         *
         * https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
         *
         * @default current-password
         * @type {'current-password' | 'new-password' | 'off' | string}
         */
        autoComplete?: InputProps['autoComplete'];
    };

/**
 * An input field for entering a password, with a toggle to show or hide it.
 *
 * For a more complete example with field usage, see the PasswordField component. Pass `requirements` to tick off the
 * password rules under the field as the user types.
 *
 * @example
 *     import { Password } from '@ptrn/react/Password';
 *
 *     () => {
 *         const [value, setValue] = useState<string | undefined>('');
 *
 *         return (
 *             <div>
 *                 <Field controlId="example-password" helperText="Use at least 12 characters." label="Password">
 *                     <Password
 *                         id="example-password"
 *                         name="password"
 *                         onChange={(next) => setValue(next)}
 *                         value={value}
 *                     />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @name Password
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Text input
 */
export function Password({
    inputProps,
    inputRef,
    name,
    onChange,
    required = false,
    containerRef,
    invalid = false,
    readOnly,
    disabled,
    id: idProp,
    autoComplete = 'current-password',
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,
    ...props
}: PasswordProps) {
    const id = useId(idProp);

    const [isShowingPassword, setIsShowingPassword] = useState(false);

    const togglePasswordVisibility = () => {
        if (disabled || readOnly) return;
        setIsShowingPassword((prev) => !prev);
    };

    return (
        <Input
            {...props}
            aria-describedby={ariaDescribedBy}
            aria-errormessage={ariaErrorMessage}
            aria-label={ariaLabel || undefined}
            autoComplete={autoComplete}
            containerRef={containerRef}
            data-ptrn-owner="password"
            id={id}
            inputProps={inputProps}
            inputRef={inputRef}
            invalid={invalid}
            name={name}
            onChange={onChange}
            onClick={(e) => {
                (e.currentTarget as HTMLElement)?.querySelector('input')?.focus();
            }}
            owner="password"
            required={required}
            showClearButton={false}
            trailing={
                !disabled &&
                !readOnly && (
                    <Button
                        data-toggle-visibility-button
                        label={isShowingPassword ? 'Hide' : 'Show'}
                        onClick={togglePasswordVisibility}
                        variant="tertiary"
                    />
                )
            }
            type={isShowingPassword ? 'text' : 'password'}
        />
    );
}
