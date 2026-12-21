import { CSSProperties, KeyboardEvent, MouseEvent, useEffect, useMemo, useState } from 'react';
import { useArrowNavigation } from '-/hooks/useArrowNavigation';
import { Placement, useFloating } from '-/hooks/useFloating';
import { useOutsideClick } from '-/hooks/useOutsideClick';
import { getElementById } from '-/utils/dom';
import { handleKeyDown } from '-/utils/handleKeyDown';

/** What the hook needs to know about each menu item. */
export type MenuButtonHookItem = {
    /** The id of the item, unique on the page. */
    id: string;
    /** A disabled item is skipped by the arrow keys and cannot be chosen. */
    disabled?: boolean;
    /** Runs when the item is chosen, after the menu has closed and focus is back on the button. */
    onClick?: () => void;
};

export type UseMenuButtonProps<Item extends MenuButtonHookItem> = {
    /** The items, in menu order. */
    items: Item[];
    /** The id of the menu element, which the button's aria-controls names while it is open. */
    menuId: string;
    /** A disabled button does not open. */
    disabled?: boolean;
    /**
     * Where the menu sits relative to the button.
     *
     * @default bottom-start
     */
    placement?: Placement;
};

/**
 * The behavior of a menu button (the WAI-ARIA menu button pattern), for a trigger that is not a ptrn Button. MenuButton
 * uses it, and so does a component whose trigger has its own look, like AvatarGroup's "+3" overflow. Use MenuButton
 * when a Button will do.
 *
 * Spread `triggerProps` on the button and give it `setReference` as its ref. Render the menu only while `open`, with
 * `menuProps` on it and `itemProps(item)` on each item.
 *
 * - Click, Enter, Space or ArrowDown opens the menu with focus on the first enabled item; ArrowUp opens it on the last.
 * - In the menu, the arrows move focus (wrapping), Home and End jump to the ends, and Enter or Space chooses the item.
 * - Choosing an item, or Escape, closes the menu and returns focus to the button. Escape does not reach a dialog around
 *   it.
 * - A click outside, or Tab, closes it and leaves focus where it went.
 */
export function useMenuButton<Item extends MenuButtonHookItem>({
    items,
    menuId,
    disabled = false,
    placement = 'bottom-start',
}: UseMenuButtonProps<Item>) {
    const enabledIds = useMemo(() => items.filter((item) => !item.disabled).map((item) => item.id), [items]);

    const { activeElementId, setActiveElementId, arrowKeyCallbacks } = useArrowNavigation({ ids: enabledIds });

    // Whether the keyboard moved focus onto the active item. Only then is the item highlighted: a menu opened by a click
    // focuses its first item too (so the arrows work from there), and a grey row nobody pointed at looks like a stuck
    // hover. Tracked here rather than with :focus-visible, which browsers set differently for focus moved by script.
    const [keyboard, setKeyboard] = useState(false);

    const open = Boolean(activeElementId);
    const closeMenu = () => setActiveElementId(null);
    const openOn = (itemId: string | undefined, byKeyboard: boolean) => {
        if (disabled || !itemId) return;
        setKeyboard(byKeyboard);
        setActiveElementId(itemId);
    };
    const byKeyboard = (callback: ((event: KeyboardEvent) => void) | null | undefined) => (event: KeyboardEvent) => {
        setKeyboard(true);
        callback?.(event);
    };

    const { elements, floatingStyles } = useFloating({ hide: !open, offsetOptions: 4, placement, refWidth: false });

    // A click outside, or tabbing away, closes the menu.
    useOutsideClick({
        elements: [elements.floating, elements.reference],
        callback: () => closeMenu(),
        disabled: !open,
        handleTabs: true,
    });

    // Focus follows the active item while the menu is open. useFloating keeps a new menu at display: none until it has
    // a position, and a hidden element cannot take focus, so focus again once it shows.
    const menuShown = open && floatingStyles.display !== 'none';
    useEffect(() => {
        if (activeElementId) getElementById(activeElementId)?.focus();
    }, [activeElementId, menuShown]);

    const closeAndRefocus = () => {
        closeMenu();
        elements.reference?.focus();
    };

    const choose = (item: Item) => {
        if (item.disabled) return;
        closeAndRefocus();
        item.onClick?.();
    };

    return {
        open,
        /** The ref setter for the trigger element. */
        setReference: elements.setReference,
        triggerProps: {
            'aria-controls': open ? menuId : undefined,
            'aria-expanded': open,
            'aria-haspopup': 'menu' as const,
            'data-open': open || undefined,
            // Enter and Space on a button arrive as a click with no pointer behind it (detail 0).
            onClick: (event: MouseEvent) => (open ? closeMenu() : openOn(enabledIds[0], event.detail === 0)),
            onKeyDown: handleKeyDown(
                {
                    ArrowDown: () => openOn(enabledIds[0], true),
                    ArrowUp: () => openOn(enabledIds[enabledIds.length - 1], true),
                },
                { preventDefault: true },
            ),
        },
        menuProps: {
            id: menuId,
            innerRef: elements.setFloating,
            role: 'menu' as const,
            style: floatingStyles as CSSProperties,
            onKeyDown: handleKeyDown(
                {
                    ArrowDown: byKeyboard(arrowKeyCallbacks.ArrowDown),
                    ArrowUp: byKeyboard(arrowKeyCallbacks.ArrowUp),
                    Home: byKeyboard(() => setActiveElementId(enabledIds[0])),
                    End: byKeyboard(() => setActiveElementId(enabledIds[enabledIds.length - 1])),
                    Enter: () => getElementById(activeElementId)?.click(),
                    Space: () => getElementById(activeElementId)?.click(),
                    Escape: closeAndRefocus,
                },
                // Stopping Escape here keeps a menu inside a Modal or Dialog from closing that too.
                { preventDefault: true, stopPropagation: true },
            ) as (event: KeyboardEvent) => void,
        },
        itemProps: (item: Item) => ({
            active: (keyboard && activeElementId === item.id) || undefined,
            'aria-disabled': item.disabled || undefined,
            id: item.id,
            onClick: () => choose(item),
            role: 'menuitem' as const,
            tabIndex: activeElementId === item.id ? 0 : -1,
        }),
    };
}
