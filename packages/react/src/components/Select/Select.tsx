import './select.scss';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { useMemo, ChangeEvent, KeyboardEvent, MouseEvent } from 'react';
import { useFieldLabelId, useFieldAria } from '-/components/Field/context';
import { ListItem, ListItemProps } from '-/components/ListItem';
import { Menu, MenuProps } from '-/components/Menu';
import { useArrowNavigation } from '-/hooks/useArrowNavigation';
import { useFloating } from '-/hooks/useFloating';
import { useId } from '-/hooks/useId';
import { useOutsideClick } from '-/hooks/useOutsideClick';
import { CommonProps, ElementProps, FieldControlProps } from '-/types/common';
import { getElementById } from '-/utils/dom';
import { handleKeyDown } from '-/utils/handleKeyDown';
import { scrollListItemsStyle, ScrollListItemsStyleProps } from '-/utils/scrollListItemsStyle';

/**
 * An option in a Select component.
 *
 * Essentially the props of ListItemProps.
 */
export type SelectOption = CommonProps<'disabled'> &
    Omit<ListItemProps, 'id' | 'onClick' | 'value'> & {
        /**
         * The value the select reports when this option is chosen.
         *
         * @required
         */
        value: string;
    };

export type SelectItem = SelectOption & { id: string };

export type SelectProps = CommonProps<'size'> &
    Omit<FieldControlProps<string, ChangeEvent<HTMLSelectElement> | KeyboardEvent | MouseEvent>, 'name'> &
    ScrollListItemsStyleProps & {
        /**
         * The name submitted with the value as part of the form data. Leave it out when the control isn't in a form (a
         * sort menu, say).
         */
        name?: string;
        /**
         * Array of options to display in the select
         *
         * @example
         *     [
         *         { id: '1', label: 'Option 1' },
         *         { id: '2', label: 'Option 2' },
         *         { id: '3', label: 'Option 3' },
         *         { id: '4', label: 'Option 4' },
         *         { id: '5', label: 'Option 5' },
         *         { id: '6', label: 'Option 6' },
         *         { id: '7', label: 'Option 7' },
         *         { id: '8', label: 'Option 8' },
         *         { id: '9', label: 'Option 9' },
         *         { id: '10', label: 'Option 10' },
         *     ];
         *
         * @type Array<SelectOption>
         * @required
         */
        options: SelectOption[];
        /**
         * Placeholder for the select
         *
         * @default Select one
         */
        placeholder?: string;
        /**
         * The width of the menu.
         *
         * If not provided, the menu will match the width of the select control.
         */
        menuWidth?: MenuProps['width'];
        /**
         * Renders a native `<select>`, as USWDS does, instead of the custom list. The browser draws the list: the
         * platform picker on phones, type-to-find and every screen reader's own select handling. Options show their
         * label only (no leading, trailing or subText), and the placeholder is an empty first option.
         *
         * @default false
         */
        native?: boolean;
    };

/**
 * A field element that allows users to select one option from a list of available choices.
 *
 * For a more complete example with field usage, see the SelectField component.
 *
 * @example
 *     import { Select } from '@ptrn/react/Select';
 *
 *     () => {
 *         const OPTIONS = [
 *             { id: '1', label: 'Option 1', value: '1' },
 *             { id: '2', label: 'Option 2', value: '2' },
 *             { id: '3', label: 'Option 3', value: '3' },
 *             { id: '4', label: 'Option 4', value: '4' },
 *             { id: '5', label: 'Option 5', value: '5' },
 *             { id: '6', label: 'Option 6', value: '6' },
 *         ];
 *
 *         const [selected, setSelected] = useState<string | undefined>(undefined);
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <Field controlId="example-select" helperText="You can change this later." label="Select an option">
 *                     <Select
 *                         id="example-select"
 *                         name="example-select"
 *                         onChange={setSelected}
 *                         options={OPTIONS}
 *                         placeholder="Select an option"
 *                         scrollLimit={5}
 *                         size="medium"
 *                         value={selected}
 *                     />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @uswds Select
 * @name Select
 * @phase Stable
 */
export function Select({
    options: optionsProp = [],
    value = '',
    onChange,
    placeholder = 'Select one',
    size = 'medium',
    disabled,
    id: idProp,
    invalid: invalidProp = false,
    readOnly,
    name,
    scrollLimit,
    required = false,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    menuWidth,
    native = false,
    'aria-describedby': ariaDescribedByProp,
    'aria-errormessage': ariaErrorMessageProp,
    ...elementProps
}: ElementProps<SelectProps, 'button'>) {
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

    const menuId = useMemo(() => `${id}-menu`, [id]);

    const { items, availableItems } = useMemo(() => {
        const nextItems = optionsProp.map((item, index): SelectItem => ({
            ...item,
            id: `${id}-item-${index}`,
            'aria-label': item.label,
            'aria-selected': value == item.value,
        }));

        return { items: nextItems, availableItems: nextItems.filter((item) => !item.disabled) };
    }, [optionsProp, id, value]);

    const selectedItem = useMemo((): SelectItem | undefined => items.find((o) => o.value === value), [items, value]);

    // The name is a label followed by the current option or placeholder, so the value is always read. The label is the
    // consumer's aria-labelledby, else the consumer's aria-label, else the visible label of a Field around the select.
    // aria-labelledby names the button itself last: in that walk the button reads as its aria-label, the current
    // option, so "Country" and "Canada" make "Country Canada".
    const fieldLabelId = useFieldLabelId(id);
    const currentLabel = selectedItem?.label || placeholder;
    const labelledBy = ariaLabelledBy || (ariaLabel ? undefined : fieldLabelId);

    const { activeElementId, setActiveElementId, arrowKeyCallbacks } = useArrowNavigation({
        ids: availableItems.map((i) => i.id),
    });

    const closeMenu = () => setActiveElementId(null);
    const open = Boolean(activeElementId);

    const { elements, floatingStyles } = useFloating({
        hide: !open,
        offsetOptions: 4,
        //match reference width if menuWidth not provided
        refWidth: !menuWidth,
    });

    useOutsideClick({
        elements: [elements.floating, elements.reference],
        callback: closeMenu,
        disabled: !open,
    });

    const spaceEnter = () => {
        if (!open) {
            elements.reference?.click();
            return;
        }
        if (activeElementId) getElementById(activeElementId)?.click();
    };

    if (native) {
        return (
            <span
                data-disabled={disabled || undefined}
                data-empty={!selectedItem || undefined}
                data-invalid={invalid || undefined}
                data-native
                data-ptrn="select"
                data-readonly={readOnly || undefined}
                data-size={size}
            >
                <select
                    {...(elementProps as Record<string, unknown>)}
                    aria-describedby={ariaDescribedBy || undefined}
                    aria-errormessage={ariaErrorMessage || undefined}
                    aria-invalid={invalid || undefined}
                    aria-label={ariaLabel || undefined}
                    aria-labelledby={ariaLabelledBy || undefined}
                    aria-readonly={readOnly || undefined}
                    data-native-select
                    disabled={disabled || undefined}
                    id={id}
                    name={name}
                    onChange={(event) => {
                        // A select has no read-only state, so a read-only one keeps its value.
                        if (readOnly) return;
                        onChange(event.target.value, event);
                    }}
                    required={required || undefined}
                    value={value}
                >
                    <option value="">{placeholder}</option>
                    {optionsProp.map((option) => (
                        <option disabled={option.disabled || undefined} key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <SvgExpandMore aria-hidden />
            </span>
        );
    }

    return (
        <>
            <input name={name} type="hidden" value={value} />
            <button
                {...elementProps}
                aria-activedescendant={activeElementId || undefined}
                aria-autocomplete="list"
                aria-controls={open ? menuId : undefined}
                aria-describedby={ariaDescribedBy || undefined}
                aria-disabled={disabled || readOnly || undefined}
                aria-errormessage={ariaErrorMessage || undefined}
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-invalid={invalid || undefined}
                aria-label={labelledBy ? currentLabel : [ariaLabel, currentLabel].filter(Boolean).join(' ')}
                aria-labelledby={labelledBy ? `${labelledBy} ${id}` : undefined}
                aria-readonly={readOnly || undefined}
                aria-required={required || undefined}
                data-invalid={invalid || undefined}
                data-open={open || undefined}
                data-ptrn="select"
                data-size={size}
                id={id}
                onBlur={(event) => {
                    const targetOutsideOfMenu =
                        event.relatedTarget && !elements.floating?.contains(event.relatedTarget as Element);
                    if (targetOutsideOfMenu) closeMenu();
                }}
                onClick={() => {
                    if (disabled || readOnly || !items.length) return;

                    if (!open) {
                        const nextActiveId = selectedItem?.id || items[0].id;
                        setActiveElementId(nextActiveId);
                        return;
                    }

                    closeMenu();
                }}
                onKeyDown={handleKeyDown(
                    {
                        ...arrowKeyCallbacks,
                        ArrowDown: (event) => {
                            if (!open) spaceEnter();
                            arrowKeyCallbacks.ArrowDown?.(event);
                        },
                        Space: spaceEnter,
                        Enter: spaceEnter,
                        'Ctrl+Option+Space': spaceEnter,
                    },
                    { preventDefault: true, stopPropagation: true },
                )}
                ref={elements.setReference}
                role="combobox"
                tabIndex={0}
                type="button"
            >
                <ListItem
                    as="span"
                    data-placeholder={!selectedItem || undefined}
                    data-ptrn-owner="select"
                    id={`${id}-selected-value`}
                    label={currentLabel}
                    leading={selectedItem?.leading}
                    onClick={undefined}
                    owner="select"
                    trailing={selectedItem?.trailing}
                />
                <SvgExpandMore />
            </button>
            <Menu
                aria-autocomplete={undefined}
                as="div"
                id={menuId}
                innerRef={elements.setFloating}
                onClickCapture={() => {
                    // Prevent the menu from closing when clicking inside it
                    // maintain focus on the select control
                    elements.reference?.focus();
                }}
                onFocus={() => {
                    elements.reference?.focus();
                }}
                owner="select"
                role="listbox"
                style={{
                    ...(open ? scrollListItemsStyle(scrollLimit, items.length) : {}),
                    ...floatingStyles,
                }}
                tabIndex={-1}
                width={menuWidth}
            >
                {items.map((item) => {
                    const isActive = activeElementId === item.id;
                    const isSelected = value === item.value;

                    return (
                        <ListItem
                            key={item.id}
                            {...item}
                            active={isActive || undefined}
                            aria-label={undefined}
                            aria-selected={isSelected}
                            as="li"
                            onClick={() => {
                                if (item.disabled) return;
                                onChange(item.value);
                                closeMenu();
                            }}
                            owner="select"
                            role="option"
                            tabIndex={-1} //show && isActive ? -1 : 0}
                            value={undefined}
                        />
                    );
                })}
            </Menu>
        </>
    );
}
