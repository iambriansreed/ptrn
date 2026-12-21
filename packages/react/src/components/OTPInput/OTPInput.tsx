import './otp-input.scss';
import { useState } from 'react';
import { useFieldLabelId } from '-/components/Field/context';
import { useId } from '-/hooks/useId';
import { CommonProps, FieldControlProps } from '-/types/common';
import { handleKeyDown } from '-/utils/handleKeyDown';

export type OTPInputProps = CommonProps<'size'> &
    Omit<FieldControlProps, 'onChange' | 'value'> & {
        /**
         * The required length of the code.
         *
         * @default 6
         * @maximum 10
         */
        length?: number;
        /**
         * When true, the input accepts both letters and numbers.
         *
         * @default false
         */
        alphanumeric?: boolean;
        /**
         * When true the input masks the entered characters.
         *
         * @default false
         */
        secure?: boolean;
        /**
         * The default value of the input.
         *
         * @remarks
         *   This prop sets the initial value of the input fields when the component first renders. It should be a string
         *   of characters that match the expected input type (numeric or alphanumeric) and should not be longer than
         *   the specified length.
         */
        defaultValue?: string;
        /**
         * The code, to set or clear it from the app (after a wrong code, say). The cells follow it whenever it changes,
         * and keep what the user types in between: keep the code that onChange reports in state and pass it back, then
         * set it to '' to clear the cells. Without it the cells start from defaultValue.
         */
        value?: string;
        /** Callback function that is called when the value reaches the full length. */
        onChange?: (value: string) => void;
    };

/**
 * A row of input fields for entering a temporary security code sent to the customer.
 *
 * For a more complete example with field usage, see the OTPInputField component.
 *
 * @example
 *     import { OTPInput } from '@ptrn/react/OTPInput';
 *
 *     () => {
 *         return (
 *             <OTPInput
 *                 name="verification-code"
 *                 length={6}
 *                 defaultValue="4821"
 *                 onChange={(value) => {
 *                     // Check the code here, for example with a debounced request to your server.
 *                     console.log('Code:', value);
 *                 }}
 *                 alphanumeric={false}
 *             />
 *         );
 *     };
 *
 * @name OTPInput
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Text input, Input mask
 */
export function OTPInput({
    defaultValue = '',
    value,
    onChange,
    name,
    id: idProp,
    length: requiredLength = 6,
    size = 'medium',
    invalid = false,
    alphanumeric = false,
    'aria-label': ariaLabelProp,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,
    disabled = false,
    readOnly = false,
    required = false,
    secure = false,
}: OTPInputProps) {
    const id = useId(idProp);

    // Inside a Field the group and the cells are named by its label, through aria-labelledby: aria-label would win over
    // it, so the default is only for an OTPInput without one. A cell lists itself after the label, and reads as its own
    // aria-label in that walk, so a cell is "<label> digit N" either way. Only then do the other cells need an id.
    const fieldLabelId = useFieldLabelId(id);
    const ariaLabel = ariaLabelProp ?? (fieldLabelId ? undefined : 'OTP input');
    const labelledBy = ariaLabel ? undefined : fieldLabelId;
    const cellId = (index: number) => (index === 0 ? id : labelledBy && `${id}-digit-${index + 1}`);

    const [values, setValuesState] = useState<string[]>((value ?? defaultValue)?.split('') || []);

    // The cells follow value whenever the app changes it, and keep the user's typing while it stays the same.
    const [shownValue, setShownValue] = useState(value);
    if (value !== shownValue) {
        setShownValue(value);
        if (value !== undefined && value !== values.join('').trim()) {
            setValuesState(value.split('').slice(0, requiredLength));
        }
    }

    const setValues = (newValues: string[] | ((prevValues: string[]) => string[])) => {
        const nextValues = typeof newValues === 'function' ? newValues(values) : newValues;
        setValuesState(nextValues);
        const nextValueString = nextValues.join('').trim();
        if (nextValueString.length === requiredLength) onChange?.(nextValueString);
    };

    const [inputs, setInputs] = useState<HTMLInputElement[]>([]);

    // Keeps only the characters the input accepts, so "123-456" is six digits and a numeric input never takes a letter.
    const accepted = (text: string) => text.replace(alphanumeric ? /[^0-9a-z]/gi : /[^0-9]/g, '');

    // Puts text into the cells from index onward and focuses the cell after the last one filled.
    const fill = (index: number, text: string) => {
        setValues((prev) => {
            const newValues = [...prev];
            for (let i = 0; i < text.length && index + i < requiredLength; i++) newValues[index + i] = text[i];
            return newValues;
        });
        inputs[Math.min(index + text.length, requiredLength - 1)]?.focus();
    };

    const onChangeInput = (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
        const raw = event.target.value;

        if (!raw) {
            setValues((prev) => {
                const newValues = [...prev];
                newValues[index] = '';
                return newValues;
            });
            return;
        }

        // The keydown filter cannot see every character: a virtual keyboard or an IME sends no readable key. The cell
        // is controlled, so ignoring the change puts its value back.
        const text = accepted(raw);
        if (!text) return;

        // A character typed beside the one already in the cell replaces it. Anything longer (a one-time code filled in
        // by the phone, or several characters inserted at once) spreads across the cells like a paste.
        const previous = values[index];
        if (previous && raw.length === 2 && (raw[0] === previous || raw[1] === previous)) {
            fill(index, accepted(raw[0] === previous ? raw[1] : raw[0]) || previous);
            return;
        }
        fill(index, text);
    };

    const ArrowUpArrowLeft = (digitIndex: number) => () => {
        // Focus the previous input and focus/select it if it exists

        const prevInput = inputs[Number(digitIndex) - 1];

        prevInput?.focus();
    };

    const ArrowDownArrowRight = (digitIndex: number) => () => {
        // Focus the next input and focus/select it if it exists
        const input = inputs[digitIndex];
        const nextInput = inputs[Number(digitIndex) + 1];

        // if the current input doesn't have a value, prevent focusing the next input and instead focus/select the current one
        if (!input.value) {
            input.focus();
            return;
        }

        nextInput?.focus();
    };

    const Backspace = (digitIndex: number) => () => {
        // If the current input has a value, just clear it and stay on this input
        if (inputs[digitIndex]?.value) {
            setValues((prev) => {
                const newValues = [...prev];
                newValues[digitIndex] = '';
                return newValues;
            });
            inputs[digitIndex]?.focus();
            return;
        }

        // If not the first input, move focus to the previous input
        if (digitIndex > 0) {
            setValues((prev) => {
                const newValues = [...prev];
                newValues[digitIndex - 1] = '';
                return newValues;
            });
            inputs[digitIndex - 1]?.focus();
        }
    };

    const canBeFocused = (index: number) => {
        // if the input is the first one, it can be focused
        if (index === 0) return true;

        // if the input currently has a value, it can be focused
        if (values[index]) return true;

        // if the next input has a value, this can be focused
        if (values[index + 1]) return true;

        // if the input is empty but it's the next one to be filled, it can be focused
        if (index === values.length) return true;

        return false;
    };

    const firstInputProps = {
        'aria-describedby': ariaDescribedBy || undefined,
        'aria-errormessage': ariaErrorMessage || undefined,
        'aria-invalid': invalid || undefined,
        name,
    };

    return (
        <div
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            data-disabled={disabled || undefined}
            data-invalid={invalid || undefined}
            data-ptrn="otp-input"
            data-readonly={readOnly || undefined}
            data-secure={secure || undefined}
            data-size={size || 'medium'}
            role="group"
        >
            <span
                data-digits
                onMouseDownCapture={(event) => {
                    // if the click wasn't on an input (between inputs), ignore it
                    if ((event.target as HTMLElement).tagName !== 'INPUT') {
                        event.preventDefault();
                        event.stopPropagation();
                    }
                }}
                role="group"
            >
                {Array.from({ length: requiredLength }, (_, index) => (
                    <input
                        data-digit
                        key={index}
                        {...(index === 0
                            ? firstInputProps
                            : {
                                  name: `${name}-${index}`,
                              })}
                        aria-label={ariaLabel ? `${ariaLabel} digit ${index + 1}` : `digit ${index + 1}`}
                        aria-labelledby={labelledBy && `${labelledBy} ${cellId(index)}`}
                        // The first cell takes a code the phone offers from a text message; the rest stay off.
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        data-index={index}
                        data-main-input={true}
                        data-not-selectable={canBeFocused(index) ? undefined : true}
                        disabled={disabled || undefined}
                        id={cellId(index) || undefined}
                        inputMode={alphanumeric ? 'text' : 'numeric'}
                        onChange={onChangeInput(index)}
                        onFocus={(event) => {
                            requestAnimationFrame(() => (event.target as HTMLInputElement)?.select());
                        }}
                        onKeyDown={(event) => {
                            if (
                                // is a single character typed without ctrl/meta/alt, so shortcuts like paste get
                                // through. Shift is not exempt: Shift+A types "A", and some layouts type digits with it.
                                event.key.length === 1 &&
                                !event.ctrlKey &&
                                !event.metaKey &&
                                !event.altKey &&
                                // only accepts numbers
                                !alphanumeric &&
                                // is not a number 0-9
                                !/^[0-9]$/.test(event.key)
                            ) {
                                event.preventDefault();
                                return;
                            }

                            handleKeyDown(
                                {
                                    Backspace: Backspace(index),
                                    ArrowUp: ArrowUpArrowLeft(index),
                                    ArrowLeft: ArrowUpArrowLeft(index),
                                    ArrowDown: ArrowDownArrowRight(index),
                                    ArrowRight: ArrowDownArrowRight(index),
                                },
                                {
                                    preventDefault: true,
                                    stopPropagation: true,
                                },
                            )(event);
                        }}
                        onMouseDown={(event) => {
                            if (!canBeFocused(index)) {
                                inputs[values.length]?.focus();
                            }

                            if (canBeFocused(index)) return;

                            event.preventDefault();
                        }}
                        onPaste={(event) => {
                            // Codes are often copied with spaces or dashes ("123-456").
                            fill(index, accepted(event.clipboardData.getData('text')));
                            event.preventDefault();
                        }}
                        readOnly={readOnly || undefined}
                        ref={(input) => {
                            if (input && !inputs.includes(input)) {
                                setInputs((prev) => {
                                    prev[index] = input;
                                    return [...prev];
                                });
                            }
                        }}
                        required={required || undefined}
                        tabIndex={canBeFocused(index) ? 0 : -1}
                        type={secure ? 'password' : 'text'}
                        value={values[index] || ''}
                    />
                ))}
            </span>
            {secure && (
                <span data-digits data-secure-dots>
                    {Array.from({ length: requiredLength }, (_, index) => (
                        <span data-dot key={index}>
                            {!!values[index]?.trim() && <span data-dot-fill />}
                        </span>
                    ))}
                </span>
            )}
        </div>
    );
}
