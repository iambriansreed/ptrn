import './input.scss';
import { SvgCancel } from '@ptrn/icons/Cancel';
import { HTMLInputAutoCompleteAttribute, HTMLInputTypeAttribute, ReactNode, useMemo, useRef } from 'react';
import { Button } from '-/components/Button';
import { CharacterCount, characterCountHintId, isOverCharacterCount } from '-/components/CharacterCount';
import { useFieldAria } from '-/components/Field/context';
import { filterMaskKey, InputMask, InputMaskValue, nextMaskedValue, resolveInputMask } from '-/components/InputMask';
import { ValidationChecklist, ValidationRequirement, validationChecklistId } from '-/components/ValidationChecklist';
import { useId } from '-/hooks/useId';
import { useTimeout } from '-/hooks/useTimeout';
import { CommonProps, ElementProps, SetRef, FieldControlProps } from '-/types/common';

export const DEFAULT = {
    size: 'medium',
    value: '',
    type: 'text' as Extract<HTMLInputTypeAttribute, 'number' | 'text'>,
    autoComplete: 'off',
} as const;

export type InputProps = CommonProps<'owner' | 'size'> &
    FieldControlProps & {
        /** The ref of the container. */
        containerRef?: SetRef<HTMLDivElement>;
        /** The ref of the input. */
        inputRef?: SetRef<HTMLInputElement>;
        /**
         * The trailing element to display in the field.
         *
         * @exampleType string
         */
        trailing?: ReactNode;
        /**
         * The leading element to display in the field.
         *
         * @exampleType string
         */
        leading?: ReactNode;
        /** The placeholder of the field. */
        placeholder?: string;
        /**
         * The type of the input. email, tel, url and search bring up the matching keyboard on phones.
         *
         * @default text
         */
        type?: Extract<HTMLInputTypeAttribute, 'email' | 'number' | 'password' | 'search' | 'tel' | 'text' | 'url'>;
        /**
         * The autocomplete attribute of the input: `off`, `on`, or the tokens naming what the field holds, such as
         * `name`, `email`, `tel` or `shipping postal-code`. Name the purpose of a field that asks for the user's own
         * details, so the browser can fill it in and assistive technology can tell what it is for. The type lists the
         * common values; the reference has every token.
         *
         * https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
         *
         * @default off
         * @type {'off' | 'on' | 'name' | 'email' | 'tel' | 'street-address' | 'postal-code' | 'username' | string}
         */
        autoComplete?: HTMLInputAutoCompleteAttribute;
        /**
         * Specifies if the clear button should be shown. This should almost always be true, but can be set to false.
         *
         * @default true
         */
        showClearButton?: boolean;
        /**
         * Formats the value as it is typed, as the USWDS input mask does: a preset (`phone`, `ssn`, `zip`,
         * `alphanumeric`, `card`), a template such as `{ template: '99/99' }` (`9` a digit, `A` a letter, `*` either),
         * or a `format` function. The field writes the spaces and dashes, ignores keys the mask does not take, and
         * shows what is left to type as underscores in place of the placeholder. `onChange` gets the formatted text.
         * The mask is hidden from assistive technology, so give an example of the format in the helper text
         * (`INPUT_MASKS.ssn.example` is "For example, 123 45 6789").
         *
         * @type InputMaskPreset
         *
         *   | InputMaskDefinition
         */
        mask?: InputMaskValue;
        /** Additional props to pass to the underlying input element. */
        inputProps?: Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof InputProps>;
        /**
         * The most characters the field holds. Without showCharacterCount the input enforces it and stops typing at the
         * limit.
         *
         * @minimum 1
         */
        maxLength?: number;
        /**
         * Shows a CharacterCount under the field: "12 characters left", then "3 characters over limit". Needs
         * maxLength. The limit becomes soft, as in USWDS: the field keeps text past it, so a paste is never cut off
         * silently, and is marked invalid while it is over.
         *
         * @default false
         */
        showCharacterCount?: boolean;
        /**
         * Shows a ValidationChecklist under the field that ticks off each requirement as the value meets it.
         *
         * @type Array<ValidationRequirement>
         */
        requirements?: ValidationRequirement[];
        /**
         * The heading of the requirements checklist.
         *
         * @default Requirements
         */
        requirementsHeading?: string;
    };

/**
 * An input that allows users to enter text, numbers or symbols on a single line.
 *
 * The input needs a name: a Field whose controlId matches its id, or an aria-label. A field that asks for the user's
 * own details names its purpose with autoComplete, such as `email` here.
 *
 * @example
 *     import { Input } from '@ptrn/react/Input';
 *
 *     () => {
 *         const [value, setValue] = useState<string>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <Field
 *                     controlId="example-control-id"
 *                     helperText="We send the receipt to this address."
 *                     label="Email"
 *                 >
 *                     <Input
 *                         autoComplete="email"
 *                         id="example-control-id"
 *                         name="email"
 *                         onChange={setValue}
 *                         value={value}
 *                     />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @uswds Text input
 * @name Input
 * @phase Stable
 */
export function Input({
    invalid: invalidProp,
    onChange,
    size = DEFAULT.size,
    value = DEFAULT.value,
    name,
    'aria-label': ariaLabel,
    inputRef,
    required = false,
    placeholder,
    id,
    leading,
    trailing,
    type = DEFAULT.type,
    readOnly,
    disabled,
    autoComplete = DEFAULT.autoComplete,
    containerRef,
    showClearButton: showClearButtonProp = true,
    owner,
    inputProps,
    mask: maskProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-errormessage': ariaErrorMessageProp,
    maxLength,
    showCharacterCount = false,
    requirements,
    requirementsHeading,
    ...props
}: ElementProps<InputProps, 'div'>) {
    // In a bare Field, the Field's helper text and error describe the control too.
    const {
        describedBy: ariaDescribedBy,
        errorMessage: ariaErrorMessage,
        invalid,
    } = useFieldAria(id, {
        describedBy: ariaDescribedByProp,
        errorMessage: ariaErrorMessageProp,
        invalid: invalidProp,
    });
    const helperId = useId(id);
    const counting = showCharacterCount && !!maxLength;
    const checking = !!requirements?.length;
    const overLimit = counting && isOverCharacterCount(value?.toString(), maxLength);
    const isInvalid = invalid || overLimit;
    const describedBy =
        [ariaDescribedBy, counting && characterCountHintId(helperId), checking && validationChecklistId(helperId)]
            .filter(Boolean)
            .join(' ') || undefined;

    const showClearButton = useMemo(
        () => showClearButtonProp !== false && !readOnly && !disabled && !!value?.toString().length,
        [showClearButtonProp, readOnly, disabled, value],
    );

    const inputRefInternal = useRef<HTMLInputElement | null>(null);

    const focusTimeout = useTimeout();

    const mask = useMemo(() => (maskProp ? resolveInputMask(maskProp) : undefined), [maskProp]);

    const inputElement = (
        <input
            {...inputProps}
            aria-describedby={describedBy}
            aria-errormessage={ariaErrorMessage || undefined}
            aria-invalid={isInvalid || undefined}
            aria-label={ariaLabel || undefined}
            autoComplete={autoComplete}
            data-main-input
            disabled={disabled || undefined}
            id={id}
            inputMode={mask?.inputMode ?? inputProps?.inputMode}
            maxLength={mask?.maxLength ?? (counting ? undefined : maxLength)}
            name={name || undefined}
            onChange={(event) => {
                const next = mask
                    ? nextMaskedValue(mask, value?.toString() ?? '', event.target.value)
                    : event.target.value;
                onChange(next, event);
            }}
            onFocus={(event) => {
                inputProps?.onFocus?.(event);
            }}
            onKeyDown={(event) => {
                if (mask) filterMaskKey(mask, event);
                inputProps?.onKeyDown?.(event);
            }}
            // A template mask stands in for the placeholder, as in USWDS.
            placeholder={(mask?.placeholder ? undefined : placeholder) || ' '}
            readOnly={readOnly || undefined}
            ref={(node) => {
                if (!node) return;
                inputRef?.(node);
                inputRefInternal.current = node;
            }}
            required={required || undefined}
            type={type}
            value={value || ''}
        />
    );

    const field = (
        <div
            {...props}
            data-disabled={disabled || undefined}
            data-empty={!value.toString().length || undefined}
            data-invalid={isInvalid || undefined}
            data-ptrn="input"
            data-ptrn-owner={owner || undefined}
            data-readonly={readOnly || undefined}
            data-show-clear-button={showClearButton || undefined}
            data-size={size}
            ref={containerRef}
        >
            {leading && <span data-leading>{leading}</span>}

            {mask?.placeholder ? (
                <span data-input-mask-shell>
                    {inputElement}
                    <InputMask mask={maskProp!} value={value?.toString() ?? ''} />
                </span>
            ) : (
                inputElement
            )}
            {trailing && <span data-trailing>{trailing}</span>}
            {showClearButton && (
                <Button
                    data-clear-button
                    icon={<SvgCancel />}
                    iconOnly
                    label="Clear"
                    onClick={() => {
                        onChange('');
                        inputRefInternal.current?.focus();
                    }}
                    onFocus={() => {
                        focusTimeout.clear();
                    }}
                    size={size}
                    // A pointer shortcut only, as USWDS keeps it: in the Tab order it put a second stop after every
                    // filled field. From the keyboard, select the text and delete it.
                    tabIndex={-1}
                    variant="tertiary"
                />
            )}
        </div>
    );

    if (!counting && !checking) return field;

    return (
        <>
            {field}
            {counting && <CharacterCount id={helperId} maxLength={maxLength} owner={owner} value={value?.toString()} />}
            {checking && (
                <ValidationChecklist
                    heading={requirementsHeading}
                    id={helperId}
                    owner={owner}
                    requirements={requirements}
                    value={value?.toString()}
                />
            )}
        </>
    );
}
