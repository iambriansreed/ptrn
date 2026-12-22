import './textarea.scss';
import { ChangeEvent, useRef } from 'react';
import { CharacterCount, characterCountHintId, isOverCharacterCount } from '-/components/CharacterCount';
import { useFieldAria } from '-/components/Field/context';
import { useId } from '-/hooks/useId';
import { CommonProps, FieldControlProps, SetRef } from '-/types/common';
import { cssWithVars } from '-/utils/cwv';

export type TextareaProps = CommonProps<'size'> &
    FieldControlProps<string, ChangeEvent<HTMLTextAreaElement>> & {
        /** The ref of the field. */
        innerRef?: SetRef<HTMLTextAreaElement>;
        /** The placeholder of the field. */
        placeholder?: string;
        /**
         * The maximum number of characters that the field will accept. Without showCharacterCount the textarea enforces
         * it and stops typing at the limit.
         *
         * @minimum 1
         */
        maxLength?: number;
        /**
         * Shows a CharacterCount under the field: "200 characters left", then "3 characters over limit". Needs
         * maxLength. The limit becomes soft, as in USWDS: the field keeps text past it, so a paste is never cut off
         * silently, and is marked invalid while it is over.
         *
         * @default false
         */
        showCharacterCount?: boolean;
        /**
         * The minimum number of rows that the textarea will show.
         *
         * @default 4
         * @minimum 3
         * @maximum 10
         */
        minRows?: number;
        /**
         * The maximum number of rows that the textarea will show.
         *
         * When set the textarea will automatically adjust its height to fit the content up to this limit.
         *
         * @default 10
         * @minimum 3
         * @maximum 10
         */
        maxRows?: number;
    };

/**
 * A component that allows users to input large amounts of text that could span multiple lines.
 *
 * This component gives you a textarea element that automatically adjusts its height to match the length of the content
 * within maximum and minimum rows. maxLength is enforced by the element itself, unless showCharacterCount shows a count
 * under the field instead.
 *
 * For a more complete example with field usage, see the TextareaField component.
 *
 * @example
 *     import { Textarea } from '@ptrn/react/Textarea';
 *
 *     () => {
 *         const [value, setValue] = useState<string | undefined>('');
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <Field controlId="example-textarea" helperText="Include as much detail as you can." label="Message">
 *                     <Textarea id="example-textarea" name="example-name" onChange={setValue} value={value} />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @element
 *
 * @uswds Text input
 * @name Textarea
 * @phase Stable
 */
export function Textarea({
    invalid: invalidProp = false,
    onChange,
    size = 'medium',
    value = '',
    name,
    innerRef,
    placeholder,
    id,
    minRows = 4,
    maxRows = 10,
    required = false,
    readOnly,
    disabled,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedByProp,
    'aria-errormessage': ariaErrorMessageProp,
    maxLength,
    showCharacterCount = false,
    ...otherProps
}: TextareaProps) {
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
    const isInvalid = invalid || (counting && isOverCharacterCount(value, maxLength));
    const describedBy =
        [ariaDescribedBy, counting && characterCountHintId(helperId)].filter(Boolean).join(' ') || undefined;

    const onInput = () => {
        const target = textareaElement.current;
        if (!target) return;
        // we know the textarea was resized, so we don't want to auto-size it
        if (target.style.height) return;
        (target.nextSibling as HTMLElement).innerText = `${target.value}\n`;
    };

    const textareaElement = useRef<HTMLTextAreaElement | null>(null);

    const field = (
        <div
            data-disabled={disabled || undefined}
            data-invalid={isInvalid || undefined}
            data-ptrn="textarea"
            data-read-only={readOnly || undefined}
            data-size={size}
            style={cssWithVars({
                '--min-rows': minRows,
                '--max-rows': maxRows,
            })}
        >
            <textarea
                {...otherProps}
                aria-describedby={describedBy}
                aria-errormessage={ariaErrorMessage || undefined}
                aria-invalid={isInvalid || undefined}
                aria-label={ariaLabel || undefined}
                disabled={disabled}
                id={id}
                maxLength={counting ? undefined : maxLength}
                name={name}
                onBlur={(event) => {
                    const target = event.target as HTMLTextAreaElement;
                    target.scrollTop = 0;
                }}
                onChange={(event) => onChange(event.target.value, event)}
                onInput={onInput}
                placeholder={placeholder}
                readOnly={readOnly}
                ref={(node) => {
                    innerRef?.(node);
                    textareaElement.current = node;
                    onInput();
                }}
                required={required || undefined}
                value={value}
            />
            <div aria-hidden data-replicated-value />
        </div>
    );

    if (!counting) return field;

    return (
        <>
            {field}
            <CharacterCount id={helperId} maxLength={maxLength} value={value} />
        </>
    );
}
