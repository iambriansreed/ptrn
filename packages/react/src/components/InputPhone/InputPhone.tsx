import './input-phone.scss';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { AsYouType, getCountryCallingCode } from 'libphonenumber-js';
import { KeyboardEvent, lazy, ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualRows } from './useVirtualRows';
import { Button } from '-/components/Button';
import { useFieldLabelId } from '-/components/Field/context';
import { FlagCode } from '-/components/Flag';
import { CODES } from '-/components/Flag/codes';
import { Input, InputProps } from '-/components/Input';
import { InputMaskDefinition } from '-/components/InputMask';
import { ListItem } from '-/components/ListItem';
import { Menu } from '-/components/Menu';
import { useArrowNavigation } from '-/hooks/useArrowNavigation';
import { useFloating } from '-/hooks/useFloating';
import { useId } from '-/hooks/useId';
import { useOutsideClick } from '-/hooks/useOutsideClick';
import { FieldControlProps } from '-/types/common';
import { countryCodeData, countryCodes, SupportedCountryCode } from '-/utils/countryCodes';
import { getElementById } from '-/utils/dom';
import { guessUserCountryCode } from '-/utils/guessUserCountryCode';
import { handleKeyDown } from '-/utils/handleKeyDown';
import { scrollListItemsStyle, ScrollListItemsStyleProps } from '-/utils/scrollListItemsStyle';
import { sendAriaLiveMessage } from '-/utils/sendAriaLiveMessage';
import { useIds } from '-/utils/useIds';

// By name, as people look a country up: in code order the list read "Andorra, United Arab Emirates, Afghanistan".
const SELECT_OPTIONS = countryCodes
    .map((code) => {
        const countryCodeDetails = countryCodeData[code];
        return {
            value: code,
            label: `${countryCodeDetails?.name}`,
            countryCallingCode: getCountryCallingCode(code),
        };
    })
    .sort((a, b) => a.label.localeCompare(b.label));

/** How long typed letters keep adding to one search, as in a native select. */
const TYPE_AHEAD_MS = 500;

/** The size of the built-in flags, the size of the icons in the button and the list. */
const FLAG_SIZE = 24;

const FLAG_CODES = new Set<string>(CODES);

/** The country of the typed number, when libphonenumber can tell it and InputPhone supports it. */
function numberCountry(text: string, fallback: SupportedCountryCode): SupportedCountryCode | undefined {
    const formatter = new AsYouType(fallback);
    formatter.input(text);
    const country = formatter.getCountry();
    return country && country in countryCodeData ? (country as SupportedCountryCode) : undefined;
}

/**
 * The flag sprite is about 136 KB, and only an `international` field shows a flag, so Flag loads on first use rather
 * than with InputPhone: an app whose phone fields show no flags never downloads it.
 */
const LazyFlag = lazy(() => import('-/components/Flag').then(({ Flag }) => ({ default: Flag })));

/** An empty space the size of a flag. */
function flagSpace(): ReactNode {
    return <span style={{ display: 'inline-block', width: FLAG_SIZE, height: FLAG_SIZE, flexShrink: 0 }} />;
}

/**
 * The flag renderFlag draws when it is `true`: the Flag for the country. The few countries the flag sprite has no flag
 * for (Christmas Island, the Falklands and a handful more) get an empty space of the same size, so the country names in
 * the list stay lined up.
 */
function renderPtrnFlag(countryCode: SupportedCountryCode): ReactNode {
    const code = countryCode.toLowerCase();
    if (!FLAG_CODES.has(code)) return flagSpace();
    // The space holds the flag's place while the sprite loads, so nothing shifts when it arrives.
    return (
        <Suspense fallback={flagSpace()}>
            <LazyFlag code={code as FlagCode} size={FLAG_SIZE} />
        </Suspense>
    );
}

export type InputPhoneProps = Omit<FieldControlProps<string, SupportedCountryCode>, 'onChange'> &
    Pick<InputProps, 'inputRef' | 'size'> &
    ScrollListItemsStyleProps & {
        /**
         * The autocomplete attribute of the input. The country code is set apart from the number, so the input holds
         * the national number and the browser fills it from the user's saved phone number. Pass `off` for a number that
         * is not the user's own, or put a section or kind in front, such as `work tel-national`.
         *
         * https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
         *
         * @default tel-national
         * @type {'tel-national' | 'off' | string}
         */
        autoComplete?: InputProps['autoComplete'];
        /**
         * Fires as the number is typed or cleared, with the value to show, formatted for the country unless
         * disableFormatting, and the country code it belongs to.
         *
         * @required
         */
        onChange: (next: string | undefined, countryCode: SupportedCountryCode) => void;
        /**
         * The default country code to select when the component is rendered. If not provided, it will attempt to guess
         * based on the user's locale. If the guessed country code is not supported, it will default to 'US'. Uses
         * [two-letter country codes](https://en.wikipedia.org/wiki/List_of_ISO_3166_country_codes).
         *
         * @type string
         */
        initialCountryCode?: SupportedCountryCode;
        /**
         * Turns off formatting: the input shows the digits as typed and `onChange` gets them unchanged. Without it, the
         * digits are formatted for the country as they are typed, "(202) 555-0142" in the United States, and `onChange`
         * gets the formatted text, which is the value to pass back.
         *
         * @default false
         */
        disableFormatting?: boolean;
        /**
         * The decorative flag shown in the country button and beside each country in the menu, which only an
         * `international` field has. `true`, the default, shows the country's Flag, `false` shows no flags, and a
         * function renders your own flag (or any icon) for a country. Either way the flag is hidden from assistive
         * technology.
         *
         * @default true
         * @type ((countryCode: SupportedCountryCode) => ReactNode) | boolean
         */
        renderFlag?: boolean | ((countryCode: SupportedCountryCode) => ReactNode);
        /**
         * Lets the user choose the country: a country button in front of the input, showing the calling code and the
         * flag, opens a menu of every supported country. The input also takes a whole international number, such as
         * "+44 20 7946 0958": a number that starts with "+" is formatted for the country of its calling code, and that
         * country is chosen once the code is known. Without it the field takes a national number of initialCountryCode
         * only, with no country button and no flags.
         *
         * @default false
         */
        international?: boolean;
    };

/**
 * An input for a phone number, formatted for its country as it is typed. With `international`, users can also choose
 * the country from a menu or type a whole "+" number.
 *
 * This is the base element: if you use it directly, give it a label.
 *
 * For a more complete example with field usage, see the InputPhoneField component.
 *
 * @example
 *     import { InputPhone } from '@ptrn/react/InputPhone';
 *
 *     () => {
 *         const [value, onChange] = useState<string | undefined>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <Field controlId="example-input-phone" helperText="Include the area code." label="Phone number">
 *                     <InputPhone
 *                         id="example-input-phone"
 *                         initialCountryCode="US"
 *                         name="example-name"
 *                         onChange={onChange}
 *                         value={value}
 *                     />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @uswds Input mask
 * @name InputPhone
 * @phase Stable
 */
export function InputPhone({
    value,
    onChange,
    disableFormatting,
    renderFlag: renderFlagProp = true,
    international = false,
    initialCountryCode,
    disabled,
    readOnly,
    name,
    id: idProp,
    invalid = false,
    required = false,
    size = 'medium',
    inputRef,
    autoComplete = 'tel-national',
    scrollLimit = 5,
    'aria-label': ariaLabelProp,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,
}: InputPhoneProps) {
    const id = useId(idProp);
    const renderFlag = renderFlagProp === true ? renderPtrnFlag : renderFlagProp || undefined;
    const menuId = useMemo(() => `${id}-menu`, [id]);

    // aria-label would win over the Field label, so the default is only for an InputPhone without one.
    const fieldLabelId = useFieldLabelId(id);
    const ariaLabel = ariaLabelProp ?? (fieldLabelId ? undefined : 'Phone number input');

    const items = useIds(`input-phone-${id}`, SELECT_OPTIONS);

    const [countryCode, setCountryCode] = useState<SupportedCountryCode>(initialCountryCode || guessUserCountryCode());

    const inputInternalRef = useRef<HTMLInputElement | null>(null);

    const { activeElementId, setActiveElementId, arrowKeyCallbacks } = useArrowNavigation({
        ids: items.map((i) => i.id),
    });

    const closeMenu = () => setActiveElementId(null);
    const open = Boolean(activeElementId);

    // The list opens on the chosen country rather than the first one.
    const selectedItemId = items.find((item) => item.value === countryCode)?.id ?? items[0]?.id ?? null;

    // The active option is scrolled into view once the list has rendered it, so the list opens at the chosen country.
    useEffect(() => {
        if (open) getElementById(activeElementId)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        // Only when the list opens; moving through it scrolls as it goes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    // Typing letters on the button moves to the first country whose name starts with them, as a native select does.
    const typed = useRef({ text: '', at: 0 });
    const typeAhead = (key: string) => {
        const now = Date.now();
        typed.current = {
            text: now - typed.current.at < TYPE_AHEAD_MS ? typed.current.text + key.toLowerCase() : key.toLowerCase(),
            at: now,
        };
        // The same letter pressed again steps through the countries it starts, as in a native select.
        const text = /^(.)\1+$/u.test(typed.current.text) ? typed.current.text[0] : typed.current.text;
        const start = Math.max(
            0,
            items.findIndex((item) => item.id === (activeElementId ?? selectedItemId)),
        );
        // A new first letter looks past the current option, so pressing it again steps through its countries.
        const order = [...items.slice(start + (text.length === 1 ? 1 : 0)), ...items.slice(0, start + 1)];
        const match = order.find((item) => item.label.toLowerCase().startsWith(text));
        if (match) setActiveElementId(match.id);
    };

    // The list holds every country (over 200), so only the rows in view are rendered: mounting them all made opening it
    // take a second or more on a slow phone.
    const activeIndex = open ? items.findIndex((item) => item.id === activeElementId) : -1;
    const rows = useVirtualRows(items.length, activeIndex, scrollLimit);

    const { elements, floatingStyles } = useFloating({
        hide: !open,
        offsetOptions: 4,
        refWidth: true,
    });

    useOutsideClick({
        elements: [elements.floating, elements.reference],
        callback: () => closeMenu(),
        disabled: !open,
    });

    const spaceEnter = () => {
        if (!open) {
            // The floating reference is the Input container, not this button, so open the list directly.
            setActiveElementId(selectedItemId);
            return;
        }
        if (activeElementId) getElementById(activeElementId)?.click();
    };

    const callingCode = useMemo(() => getCountryCallingCode(countryCode), [countryCode]);

    // The number is masked with InputMask: digits only, formatted for the country as they are typed. A country's
    // numbers vary in length, so the mask is a format function rather than a fixed template.
    const mask = useMemo<InputMaskDefinition>(
        () => ({
            format: disableFormatting ? (next) => next : (next) => new AsYouType(countryCode).input(next),
            // An international number starts with "+"; AsYouType drops one anywhere else.
            accept: international ? /[0-9+]/ : /[0-9]/,
            inputMode: 'tel',
        }),
        [countryCode, disableFormatting, international],
    );

    // A "+" number names its own country by its calling code; until the code is known, or for a national number, the
    // chosen country stands.
    const numberCountryOf = (text: string | undefined) =>
        international && text?.trim().startsWith('+') ? numberCountry(text, countryCode) : undefined;

    const countryButtonKeys = handleKeyDown(
        {
            ...arrowKeyCallbacks,
            // On a closed list ArrowDown opens it on the chosen country, as a native select does.
            ArrowDown: (event) => {
                if (!open) {
                    spaceEnter();
                    return;
                }
                arrowKeyCallbacks.ArrowDown?.(event);
            },
            Space: spaceEnter,
            Enter: spaceEnter,
            Escape: closeMenu,
            'Ctrl+Option+Space': spaceEnter,
        },
        { preventDefault: true, stopPropagation: true },
    );

    const countryButton = (
        <Button
            aria-activedescendant={open ? activeElementId || undefined : undefined}
            aria-controls={open ? menuId : undefined}
            aria-disabled={disabled || undefined}
            aria-expanded={open}
            aria-haspopup="listbox"
            // The name says which country is chosen; the button shows only its flag and calling code.
            aria-label={`Country code, ${countryCodeData[countryCode]?.name} +${callingCode}`}
            aria-owns={menuId}
            aria-readonly={readOnly || undefined}
            disabled={disabled || readOnly}
            label="Open country code menu"
            name={`${name}-country-code`}
            onClick={(event) => {
                const nextOpen = !open;
                if (nextOpen) {
                    setActiveElementId(selectedItemId);
                } else {
                    setActiveElementId(null);
                }
                event.preventDefault();
            }}
            onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
                if (event.key.length === 1 && /\p{L}/u.test(event.key) && !event.ctrlKey && !event.metaKey) {
                    event.preventDefault();
                    event.stopPropagation();
                    typeAhead(event.key);
                    return;
                }
                countryButtonKeys(event);
            }}
            role="combobox"
            variant="tertiary"
        >
            {renderFlag && <span aria-hidden>{renderFlag(countryCode)}</span>}
            <span aria-hidden>{`+${callingCode}`}</span>
            <SvgExpandMore />
        </Button>
    );

    return (
        <>
            <div data-ptrn="input-phone">
                <Input
                    aria-describedby={ariaDescribedBy}
                    aria-errormessage={ariaErrorMessage}
                    aria-label={ariaLabel || undefined}
                    autoComplete={autoComplete}
                    containerRef={elements.setReference}
                    disabled={disabled}
                    id={id}
                    inputRef={(node) => {
                        inputRef?.(node);
                        inputInternalRef.current = node;
                    }}
                    invalid={invalid}
                    leading={international ? countryButton : undefined}
                    // The mask puts the phone keypad and the digit filter on the input, not the Input container, so
                    // the country and clear buttons in the field keep their own keys.
                    mask={mask}
                    name={name}
                    onChange={(next) => {
                        const typedCountry = numberCountryOf(next);
                        if (typedCountry && typedCountry !== countryCode) setCountryCode(typedCountry);
                        onChange(next, typedCountry ?? countryCode);
                    }}
                    owner="input-phone"
                    readOnly={readOnly}
                    required={required}
                    size={size}
                    value={value}
                />
            </div>
            {open && international && (
                <Menu
                    aria-autocomplete={undefined}
                    as="div"
                    id={menuId}
                    innerRef={(node: HTMLDivElement | null) => {
                        elements.setFloating(node);
                        rows.listRef(node);
                    }}
                    label="Select country code"
                    onClickCapture={() => {
                        // Prevent the menu from closing when clicking inside it
                        // maintain focus on the select control
                        inputInternalRef.current?.focus();
                    }}
                    onFocus={() => {
                        inputInternalRef.current?.focus();
                    }}
                    owner="input-phone"
                    role="listbox"
                    style={{
                        ...(open ? scrollListItemsStyle(scrollLimit, items.length) : {}),
                        ...floatingStyles,
                    }}
                    tabIndex={-1}
                >
                    {items.slice(rows.start, rows.end).map(({ countryCallingCode, ...item }, offset) => (
                        <ListItem
                            {...item}
                            active={item.id === activeElementId}
                            // Only some countries are in the page at a time, so each says where it sits in the whole list.
                            aria-posinset={rows.start + offset + 1}
                            aria-selected={item.value === countryCode}
                            aria-setsize={items.length}
                            key={item.id}
                            leading={
                                renderFlag && <span aria-hidden>{renderFlag(item.value as SupportedCountryCode)}</span>
                            }
                            onClick={() => {
                                setCountryCode(item.value as SupportedCountryCode);
                                sendAriaLiveMessage(`Selected country code ${item.label}`);
                                closeMenu();
                                inputInternalRef.current?.focus();
                            }}
                            role="option"
                            style={{
                                marginBlockStart: offset === 0 ? rows.before : undefined,
                                marginBlockEnd: rows.start + offset === rows.end - 1 ? rows.after : undefined,
                            }}
                            trailing={`(+${countryCallingCode})`}
                        />
                    ))}
                </Menu>
            )}
        </>
    );
}
