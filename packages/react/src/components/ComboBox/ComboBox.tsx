import './combo-box.scss';
import { SvgCancel } from '@ptrn/icons/Cancel';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '-/components/Button';
import { useFieldAria } from '-/components/Field/context';
import { Input, InputProps } from '-/components/Input';
import { ListItem } from '-/components/ListItem';
import { Menu } from '-/components/Menu';
import { Txt } from '-/components/Txt';
import { useFloating } from '-/hooks/useFloating';
import { useId } from '-/hooks/useId';
import { FieldControlProps } from '-/types/common';
import { getElementById } from '-/utils/dom';
import { scrollListItemsStyle, ScrollListItemsStyleProps } from '-/utils/scrollListItemsStyle';
import { sendAriaLiveMessage } from '-/utils/sendAriaLiveMessage';

/** An option in a ComboBox: the text shown and the value it submits, as an `<option>` has. */
export type ComboBoxOption = {
    /** The text shown and matched against what is typed. */
    label: string;
    /** The value submitted with the form and passed to onChange. */
    value: string;
    /** An option that shows but cannot be chosen. */
    disabled?: boolean;
};

export type ComboBoxProps = FieldControlProps<string, ComboBoxOption | undefined> &
    Pick<InputProps, 'inputRef' | 'size'> &
    ScrollListItemsStyleProps & {
        /**
         * The options to choose from, as the `<option>`s of the select a USWDS combo box enhances.
         *
         * @example
         *     [
         *         { value: 'apple', label: 'Apple' },
         *         { value: 'apricot', label: 'Apricot' },
         *         { value: 'banana', label: 'Banana' },
         *         { value: 'blackberry', label: 'Blackberry' },
         *         { value: 'blueberry', label: 'Blueberry' },
         *         { value: 'cherry', label: 'Cherry' },
         *         { value: 'grape', label: 'Grape' },
         *         { value: 'lemon', label: 'Lemon' },
         *         { value: 'mango', label: 'Mango' },
         *         { value: 'peach', label: 'Peach' },
         *         { value: 'pear', label: 'Pear' },
         *         { value: 'plum', label: 'Plum' },
         *     ];
         *
         * @type Array<ComboBoxOption>
         * @required
         */
        options: ComboBoxOption[];
        /** Shown while the field is empty. */
        placeholder?: string;
        /**
         * Shows every option while typing and only moves the active option to the first match, as USWDS's
         * `data-disable-filtering` does.
         *
         * @default false
         */
        disableFiltering?: boolean;
    };

type Item = ComboBoxOption & { id: string };

/** Options whose label starts with the query come first, then those that contain it, as in USWDS. */
function filterOptions(items: Item[], query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    const startsWith = items.filter((item) => item.label.toLowerCase().startsWith(q));
    const contains = items.filter((item) => !startsWith.includes(item) && item.label.toLowerCase().includes(q));
    return [...startsWith, ...contains];
}

/**
 * A field that replaces a select when there are too many options to scroll: type to filter the list, then choose one.
 * It holds one of its options or nothing, never free text, and submits the option's value with its form under `name`.
 *
 * Follows the USWDS combo box: a toggle button opens the full list, a clear button empties the field, typing narrows
 * the list to options that start with and then contain the text, the number of results is announced, and leaving the
 * field puts back the chosen option's label (or empties text that matches none). Focus stays in the field; the active
 * option is aria-activedescendant.
 *
 * @example
 *     import { ComboBox } from '@ptrn/react/ComboBox';
 *
 *     () => {
 *         const [fruit, setFruit] = useState<string | undefined>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <Field controlId="example-combo-box" label="Select a fruit">
 *                     <ComboBox
 *                         id="example-combo-box"
 *                         name="fruit"
 *                         onChange={setFruit}
 *                         options={[
 *                             { value: 'apple', label: 'Apple' },
 *                             { value: 'apricot', label: 'Apricot' },
 *                             { value: 'banana', label: 'Banana' },
 *                             { value: 'blackberry', label: 'Blackberry' },
 *                             { value: 'blueberry', label: 'Blueberry' },
 *                             { value: 'cherry', label: 'Cherry' },
 *                         ]}
 *                         value={fruit}
 *                     />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @uswds Combo box
 * @name ComboBox
 * @phase Stable
 */
export function ComboBox({
    options,
    value,
    onChange,
    placeholder,
    disableFiltering = false,
    id: idProp,
    name,
    size = 'medium',
    disabled = false,
    readOnly = false,
    required = false,
    invalid: invalidProp = false,
    inputRef,
    scrollLimit = 6,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedByProp,
    'aria-errormessage': ariaErrorMessageProp,
}: ComboBoxProps) {
    const id = useId(idProp);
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
    const listId = `${id}-list`;
    const inputInternalRef = useRef<HTMLInputElement | null>(null);

    const items = useMemo(
        () => options.map((option, index): Item => ({ ...option, id: `${id}-option-${index}` })),
        [options, id],
    );
    const selected = items.find((item) => item.value === value);

    // The text in the field. It is the chosen option's label until the user types ("pristine" in USWDS).
    const [text, setText] = useState(selected?.label ?? '');
    const [pristine, setPristine] = useState(true);
    const [open, setOpen] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);

    // A value set from outside shows its label, unless the user is typing.
    useEffect(() => {
        if (pristine) setText(selected?.label ?? '');
    }, [selected?.label, pristine]);

    const shown = useMemo(
        () => (pristine || disableFiltering ? items : filterOptions(items, text)),
        [items, text, pristine, disableFiltering],
    );
    const selectable = shown.filter((item) => !item.disabled);

    const { elements, floatingStyles } = useFloating({ hide: !open, offsetOptions: 4, refWidth: true });

    useEffect(() => {
        if (!open) return;
        sendAriaLiveMessage(
            shown.length ? `${shown.length} result${shown.length > 1 ? 's' : ''} available.` : 'No results.',
        );
    }, [open, shown.length]);

    const moveTo = (item: Item | undefined) => {
        setActiveId(item?.id ?? null);
        if (item) getElementById(item.id)?.scrollIntoView({ block: 'nearest' });
    };

    const show = () => {
        if (disabled || readOnly) return;
        setOpen(true);
        if (pristine && selected) moveTo(selected);
    };

    const hide = () => {
        setOpen(false);
        setActiveId(null);
    };

    const choose = (item: Item) => {
        if (item.disabled) return;
        setText(item.label);
        setPristine(true);
        hide();
        onChange(item.value, item);
        inputInternalRef.current?.focus();
    };

    // Put back the chosen option's label, or empty the field when nothing is chosen.
    const reset = () => {
        setText(selected?.label ?? '');
        setPristine(true);
    };

    // Enter without an active option chooses an option whose label is exactly the text, else resets.
    const complete = () => {
        const match = items.find((item) => !item.disabled && item.label.toLowerCase() === text.trim().toLowerCase());
        if (match && text.trim()) choose(match);
        else reset();
        hide();
    };

    const clear = () => {
        setText('');
        setPristine(false);
        if (value) onChange(undefined, undefined);
        inputInternalRef.current?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (disabled || readOnly) return;
        const index = selectable.findIndex((item) => item.id === activeId);

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                if (!open) setOpen(true);
                moveTo(index < 0 ? selectable[0] : (selectable[index + 1] ?? selectable[index]));
                return;
            case 'ArrowUp':
                if (!open) return;
                event.preventDefault();
                // Up from the first option goes back to the text, and closes the list, as in USWDS.
                if (index <= 0) hide();
                else moveTo(selectable[index - 1]);
                return;
            case 'Enter': {
                event.preventDefault();
                const active = selectable.find((item) => item.id === activeId);
                if (open && active) choose(active);
                else complete();
                return;
            }
            case 'Escape':
                if (!open && pristine) return;
                event.preventDefault();
                hide();
                reset();
                return;
            case 'Tab': {
                const active = selectable.find((item) => item.id === activeId);
                if (open && active) choose(active);
                return;
            }
        }
    };

    useEffect(() => {
        if (disableFiltering && !pristine && open) {
            const first = filterOptions(selectable, text)[0];
            moveTo(text.trim() ? first : undefined);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text]);

    const showClear = !!text && !disabled && !readOnly;

    return (
        <div
            data-open={open || undefined}
            data-ptrn="combo-box"
            onBlur={(event) => {
                if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
                hide();
                reset();
            }}
        >
            <input disabled={disabled || undefined} name={name} type="hidden" value={value ?? ''} />
            <Input
                aria-describedby={ariaDescribedBy}
                aria-errormessage={ariaErrorMessage}
                aria-label={ariaLabel}
                autoComplete="off"
                containerRef={elements.setReference}
                disabled={disabled}
                id={id}
                inputProps={{
                    'aria-activedescendant': (open && activeId) || undefined,
                    'aria-autocomplete': 'list',
                    'aria-controls': listId,
                    'aria-expanded': open,
                    role: 'combobox',
                    spellCheck: false,
                    autoCapitalize: 'off',
                    onClick: show,
                    onKeyDown,
                }}
                inputRef={(node) => {
                    inputRef?.(node);
                    inputInternalRef.current = node;
                }}
                invalid={invalid}
                // The hidden input submits the value; the text is not submitted.
                name=""
                onChange={(next) => {
                    setText(next ?? '');
                    setPristine(false);
                    setActiveId(null);
                    if (!disabled && !readOnly) setOpen(true);
                }}
                owner="combo-box"
                placeholder={placeholder}
                readOnly={readOnly}
                required={required}
                showClearButton={false}
                size={size}
                trailing={
                    <>
                        {showClear && (
                            <Button
                                data-combo-box-clear
                                icon={<SvgCancel />}
                                iconOnly
                                label="Clear the select contents"
                                onClick={clear}
                                size={size}
                                variant="tertiary"
                            />
                        )}
                        <Button
                            data-combo-box-toggle
                            disabled={disabled || readOnly}
                            icon={<SvgExpandMore />}
                            iconOnly
                            label="Toggle the dropdown list"
                            onClick={() => {
                                if (open) hide();
                                else show();
                                inputInternalRef.current?.focus();
                            }}
                            size={size}
                            tabIndex={-1}
                            variant="tertiary"
                        />
                    </>
                }
                value={text}
            />
            <Menu
                as="div"
                id={listId}
                innerRef={elements.setFloating}
                label="Options"
                owner="combo-box"
                role="listbox"
                style={{
                    ...(open ? scrollListItemsStyle(scrollLimit, Math.max(shown.length, 1)) : {}),
                    ...floatingStyles,
                }}
                tabIndex={-1}
            >
                {open && !shown.length && (
                    <div aria-disabled="true" aria-selected="false" data-ptrn="no-items-found" role="option">
                        <Txt as="div" variant="body-base">
                            No results found
                        </Txt>
                    </div>
                )}
                {open &&
                    shown.map((item, index) => (
                        <ListItem
                            active={item.id === activeId || undefined}
                            aria-disabled={item.disabled || undefined}
                            aria-posinset={index + 1}
                            aria-selected={item.value === value}
                            aria-setsize={shown.length}
                            as="li"
                            id={item.id}
                            key={item.id}
                            label={item.label}
                            onClick={() => choose(item)}
                            onMouseDown={(event: React.MouseEvent) => event.preventDefault()}
                            onMouseEnter={() => !item.disabled && setActiveId(item.id)}
                            owner="combo-box"
                            role="option"
                            tabIndex={-1}
                        />
                    ))}
            </Menu>
        </div>
    );
}
