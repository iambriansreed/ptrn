import './menu.scss';
import { ElementType, ReactNode } from 'react';
import { useId } from '-/hooks/useId';
import { CommonProps, ElementProps, SetRef } from '-/types/common';

export function menuItemId(menuId: string, index: number) {
    return `menu-${menuId}-item-${index}`;
}

export type MenuProps<As extends ElementType = ElementType> = CommonProps<'id' | 'owner' | 'role' | 'style'> & {
    /** A ref to the inner div element. */
    innerRef?: SetRef<HTMLDivElement>;
    /**
     * The items to display in the menu. These should be ListItem and Divider components.
     *
     * @required
     */
    children: ReactNode;
    /**
     * A label for the menu for screen readers.
     *
     * This is required if the role is set to "menu" or "listbox".
     */
    label?: string;
    /**
     * The element type to render as.
     *
     * @default div
     * @type ElementType
     */
    as?: As;
    /**
     * The width of the menu.
     *
     * @type HTMLElement.style.width
     * @exampleType string
     */
    width?: HTMLElement['style']['width'];
};

/**
 * The surface a list of options sits on: the panel of Select, ComboBox, MenuButton and the other pickers.
 *
 * Menu is only the box. It adds no role and no keyboard handling, so on its own it is not a menu or a listbox for
 * assistive technology. To let someone pick one option, use Select (or ComboBox to filter); for a list of actions, use
 * MenuButton. If you build your own picker on Menu, give it `role="listbox"` and a label, and wire the arrow keys and
 * aria-activedescendant yourself, as Select does.
 *
 * @example
 *     import { Menu } from '@ptrn/react/Menu';
 *
 *     <Menu>
 *         <ListItem label="Item 1" />
 *         <ListItem label="Item 2" />
 *         <ListItem label="Item 3" />
 *     </Menu>;
 *
 * @name Menu
 * @phase Stable
 * @ptrnOnly
 */
export function Menu({
    as,
    innerRef,
    id: idProp,
    children,
    owner,
    label,
    width,
    ...props
}: ElementProps<MenuProps, 'div'>) {
    const menuId = useId(idProp);

    const As = as || 'div';

    return (
        <As
            {...props}
            aria-label={label || undefined}
            data-ptrn-owner={owner || undefined}
            data-ptrn-utility="menu"
            id={menuId}
            ref={innerRef}
            style={{ ...props.style, width }}
        >
            {children}
        </As>
    );
}
