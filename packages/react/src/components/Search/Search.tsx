import './search.scss';
import { SvgSearch } from '@ptrn/icons/Search';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Button } from '-/components/Button';
import { InputProps, Input } from '-/components/Input';
import { ListItem, ListItemProps } from '-/components/ListItem';
import { Menu } from '-/components/Menu';
import { Txt } from '-/components/Txt';
import { useArrowNavigation } from '-/hooks/useArrowNavigation';
import { useFloating } from '-/hooks/useFloating';
import { useId } from '-/hooks/useId';
import { useOutsideClick } from '-/hooks/useOutsideClick';
import { FieldControlProps } from '-/types/common';
import { handleKeyDown } from '-/utils/handleKeyDown';
import { scrollListItemsStyle, ScrollListItemsStyleProps } from '-/utils/scrollListItemsStyle';
import { sendAriaLiveMessage } from '-/utils/sendAriaLiveMessage';
import { useIds } from '-/utils/useIds';

/**
 * An option in a Search component.
 *
 * Essentially the props for a ListItem.
 */
export type SearchOption = Pick<ListItemProps, 'label' | 'leading' | 'trailing'>;

export type SearchProps<O extends SearchOption = SearchOption> = Omit<
    FieldControlProps<string, O>,
    'invalid' | 'name' | 'readOnly' | 'required'
> &
    Pick<InputProps, 'inputRef' | 'size' | 'trailing'> &
    ScrollListItemsStyleProps & {
        /**
         * The name submitted with the value as part of the form data. Leave it out when the control isn't in a form (a
         * search box that handles its own submit, say).
         */
        name?: string;
        /**
         * The placeholder of the field.
         *
         * @default Search
         *
         * @required
         */
        placeholder: string;
        /**
         * The results to filter as the user types, shown in a list under the field. Without items the field is a plain
         * search box and shows no list; an empty array shows "No results found" for any query.
         *
         * @example
         *     [
         *         { label: 'Apple pie' },
         *         { label: 'Banana split' },
         *         { label: 'Cherry tart' },
         *         { label: 'Dragonfruit sorbet' },
         *         { label: 'Elderberry jam' },
         *         { label: 'Fig crumble' },
         *         { label: 'Grape soda' },
         *         { label: 'Honeydew smoothie' },
         *         { label: 'Ice cream sandwich' },
         *         { label: 'Jackfruit pudding' },
         *     ];
         *
         * @type Array<SearchOption>
         */
        items?: O[];
        /**
         * Message to display when no results are found
         *
         * @type multiline
         */
        noResultsMessage?: string;
        /**
         * Called with the text when the user presses Enter (with no result active) or the submit button. With it, the
         * search is its own `<form role="search">`, as in USWDS; without it, the search is a `role="search"` region and
         * the submit button submits the form around it.
         */
        onSubmit?: (value: string) => void;
        /**
         * The text of the submit button. At `small` the button shows only the search icon and this is its name.
         *
         * @default Search
         */
        submitLabel?: string;
        /**
         * Hides the submit button, for a search that acts as the user types. The field then shows a search icon.
         *
         * @default false
         */
        hideSubmitButton?: boolean;
    };

/**
 * A search field with a submit button, as the USWDS search component has: the field and the button joined, in three
 * sizes, the button showing "Search" at medium and large and only the search icon at small. It sits in a search
 * landmark. Give it `items` and it also filters them into a list of results as the user types.
 *
 * @example
 *     import { Search } from '@ptrn/react/Search';
 *
 *     () => {
 *         const [query, setQuery] = useState('');
 *         const [submitted, setSubmitted] = useState('');
 *
 *         return (
 *             <div style={{ maxWidth: 400 }}>
 *                 <Search
 *                     aria-label="Search"
 *                     name="search"
 *                     onChange={setQuery}
 *                     onSubmit={setSubmitted}
 *                     placeholder="Search the site"
 *                     value={query}
 *                 />
 *                 {submitted && <p>{`Searching for ${submitted}`}</p>}
 *             </div>
 *         );
 *     };
 *
 * @uswds Search
 * @name Search
 * @phase Stable
 */
export function Search<O extends SearchOption>({
    items: itemsProp,
    noResultsMessage,
    placeholder = 'Search',
    id: idProp,
    inputRef,
    name,
    size = 'medium',
    value,
    onChange,
    disabled = false,
    scrollLimit,
    trailing,
    onSubmit,
    submitLabel = 'Search',
    hideSubmitButton = false,
    'aria-label': ariaLabel,
}: SearchProps<O>) {
    const id = useId(idProp);
    const Root = onSubmit ? 'form' : 'div';
    const menuId = `${id}-menu`;
    const noResultsId = `${id}-no-results`;

    const items = useIds(`search-${id}`, itemsProp || []);

    const [hasFocus, setHasFocus] = useState(false);

    const filteredItems = useMemo(() => {
        const valueStr = value?.toString().trim().toLowerCase() || '';
        return items.filter((item) => !valueStr || item.label.toLowerCase().includes(valueStr));
    }, [items, value]);

    const hasQuery = !!value?.trim().length;
    // Only a search through items can come up empty. Without items the field is a plain search box (the app shows the
    // results itself), so it opens no list; `items={[]}` is still a search that found nothing.
    const noResults = itemsProp !== undefined && hasQuery && filteredItems.length === 0;

    useEffect(() => {
        if (noResults) sendAriaLiveMessage('No results found', 'assertive');
    }, [noResults, value]);

    // Choosing an option or pressing Escape closes the list until the next keystroke.
    const [dismissed, setDismissed] = useState(false);

    const { activeElementId, setActiveElementId, arrowKeyCallbacks } = useArrowNavigation({
        // The no-results row stands in for the options, so the active id stays valid while nothing matches.
        ids: noResults ? [noResultsId] : filteredItems.map((i) => i.id),
    });

    const closeMenu = () => setActiveElementId(null);
    const open = Boolean(activeElementId);

    const { elements, floatingStyles } = useFloating({
        hide: !open,
        offsetOptions: 4,
        refWidth: true,
    });

    useOutsideClick({
        elements: [elements.floating, elements.reference],
        callback: () => {
            setHasFocus(false);
            closeMenu();
        },
        disabled: !open,
        handleTabs: true,
    });

    const choose = (item: (typeof items)[number]) => {
        onChange(item.label, item);
        setDismissed(true);
        closeMenu();
    };

    useEffect(() => {
        if (!hasFocus || dismissed) return setActiveElementId(null);
        if (noResults) return setActiveElementId(noResultsId);
        if (activeElementId) return;
        setActiveElementId(hasQuery ? (filteredItems[0]?.id ?? null) : null);
    }, [hasFocus, dismissed, noResults, hasQuery, filteredItems, activeElementId, setActiveElementId, noResultsId]);

    return (
        <>
            <Root
                data-hide-submit={hideSubmitButton || undefined}
                data-ptrn="search"
                data-size={size}
                onSubmit={
                    onSubmit
                        ? (event: FormEvent) => {
                              event.preventDefault();
                              onSubmit(value ?? '');
                          }
                        : undefined
                }
                role="search"
            >
                <Input
                    aria-label={ariaLabel}
                    autoComplete="off"
                    containerRef={elements.setReference}
                    disabled={disabled}
                    id={id}
                    inputProps={{
                        'aria-controls': open ? menuId : undefined,
                        'aria-expanded': open,
                        'aria-haspopup': 'listbox',
                        'aria-activedescendant': activeElementId || undefined,
                        'aria-autocomplete': 'list',
                        role: 'combobox',
                        spellCheck: 'false',
                    }}
                    inputRef={(node) => {
                        if (!node) return;
                        inputRef?.(node);
                    }}
                    leading={hideSubmitButton ? <SvgSearch /> : undefined}
                    // Input requires a name; an empty one is left out of the form data, as no name would be.
                    name={name ?? ''}
                    onChange={(str) => {
                        setDismissed(false);
                        onChange(str);
                    }}
                    onFocus={() => setHasFocus(true)}
                    // Up and Down move through the results (Down opens them); Left, Right and Space stay text editing.
                    // Enter chooses only while the list is open, so a closed search can still submit its form.
                    onKeyDown={handleKeyDown(
                        {
                            ArrowDown: (event) => {
                                setDismissed(false);
                                arrowKeyCallbacks.ArrowDown?.(event);
                            },
                            ArrowUp: (event) => {
                                if (open) arrowKeyCallbacks.ArrowUp?.(event);
                            },
                            ...(open
                                ? {
                                      Enter: () => {
                                          const item = filteredItems.find((entry) => entry.id === activeElementId);
                                          if (item) choose(item);
                                      },
                                      Escape: () => {
                                          setDismissed(true);
                                          closeMenu();
                                      },
                                  }
                                : {}),
                        },
                        { preventDefault: true, stopPropagation: true },
                    )}
                    owner="search"
                    placeholder={placeholder}
                    size={size}
                    trailing={trailing}
                    value={value}
                />
                {!hideSubmitButton && (
                    <Button
                        data-search-submit
                        disabled={disabled}
                        icon={size === 'small' ? <SvgSearch /> : undefined}
                        iconOnly={size === 'small'}
                        label={submitLabel}
                        size={size}
                        type="submit"
                        variant="primary"
                    />
                )}
            </Root>
            <Menu
                aria-autocomplete={undefined}
                as="div"
                id={menuId}
                innerRef={elements.setFloating}
                label="Search results"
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
                    ...(open ? scrollListItemsStyle(scrollLimit, filteredItems.length) : {}),
                    ...floatingStyles,
                }}
                tabIndex={-1}
            >
                {activeElementId === noResultsId && (
                    <div
                        aria-disabled="true"
                        aria-selected="false"
                        data-ptrn="no-items-found"
                        id={noResultsId}
                        role="option"
                    >
                        <Txt as="div" variant="heading-h5">
                            No results found
                        </Txt>
                        {noResultsMessage && (
                            <Txt as="div" variant="body-base">
                                {noResultsMessage}
                            </Txt>
                        )}
                    </div>
                )}
                {filteredItems.map((item) => {
                    const isActive = activeElementId === item.id;
                    const isSelected = value == item.label;

                    return (
                        <ListItem
                            key={item.id}
                            {...item}
                            active={isActive || undefined}
                            aria-label={undefined}
                            aria-selected={isSelected}
                            as="li"
                            onClick={() => choose(item)}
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
