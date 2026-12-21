import './menu-button.scss';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { isValidElement, ReactNode, useMemo } from 'react';
import { Button, ButtonProps } from '-/components/Button';
import { ListItem, ListItemProps } from '-/components/ListItem';
import { Menu, MenuProps } from '-/components/Menu';
import { useId } from '-/hooks/useId';
import { useMenuButton } from '-/hooks/useMenuButton';
import { CommonProps } from '-/types/common';
import { scrollListItemsStyle, ScrollListItemsStyleProps } from '-/utils/scrollListItemsStyle';

/** One action in a MenuButton's menu. */
export type MenuButtonItem = CommonProps<'disabled'> &
    Pick<ListItemProps, 'href' | 'label' | 'subText'> & {
        /**
         * An icon before the label.
         *
         * @type PtrnIcon
         */
        leading?: ReactNode;
        /**
         * Runs when the item is chosen, after the menu has closed and focus is back on the button.
         *
         * @type () => void
         */
        onClick?: () => void;
    };

export type MenuButtonProps = CommonProps<'aria-label' | 'disabled' | 'id' | 'owner'> &
    Pick<ButtonProps, 'icon' | 'iconOnly' | 'label' | 'size' | 'variant' | 'width'> &
    ScrollListItemsStyleProps & {
        /**
         * The actions in the menu. An item with `href` is a link; one with `onClick` runs it.
         *
         * @example
         *     [
         *         { label: 'Edit', leading: <SvgEdit />, onClick: () => {} },
         *         { label: 'Share', leading: <SvgShare />, onClick: () => {} },
         *         { label: 'Help', href: '/help' },
         *     ];
         *
         * @type Array<MenuButtonItem>
         * @required
         */
        items: MenuButtonItem[];
        /**
         * Which edge of the button the menu lines up with. Use `bottom-end` for a button at the right edge of a row or
         * card, so the menu opens inward. The menu flips above the button when there is no room below.
         *
         * @default bottom-start
         */
        placement?: 'bottom-end' | 'bottom-start';
        /**
         * The width of the menu.
         *
         * @default fit-content
         */
        menuWidth?: MenuProps['width'];
        /**
         * The menu's accessible name, when it should differ from the button's (a "Show 5 more pages" button opening a
         * "5 more pages" menu). Defaults to `aria-label`, then `label`.
         */
        menuLabel?: string;
    };

/**
 * A button that opens a menu of actions, such as the "more" menu on a table row or a card. Choosing an item runs its
 * `onClick` or follows its `href`, and closes the menu.
 *
 * Use Select instead when the choice is a value that stays selected, like a form field.
 *
 * @example
 *     import { MenuButton } from '@ptrn/react/MenuButton';
 *     import { SvgMoreVert } from '@ptrn/icons/MoreVert';
 *     import { SvgEdit } from '@ptrn/icons/Edit';
 *     import { SvgDelete } from '@ptrn/icons/Delete';
 *
 *     <MenuButton
 *         icon={<SvgMoreVert />}
 *         iconOnly
 *         items={[
 *             { label: 'Edit', leading: <SvgEdit />, onClick: () => action('Edit chosen') },
 *             { label: 'Delete', leading: <SvgDelete />, onClick: () => action('Delete chosen') },
 *         ]}
 *         label="Actions for Maya Patel"
 *         placement="bottom-end"
 *         variant="tertiary"
 *     />;
 *
 * @name MenuButton
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Language selector
 */
export function MenuButton({
    items: itemsProp,
    label,
    icon,
    iconOnly = false,
    size = 'medium',
    variant = 'secondary',
    width = 'hug',
    disabled = false,
    placement = 'bottom-start',
    menuWidth = 'fit-content',
    menuLabel,
    scrollLimit,
    id: idProp,
    owner,
    'aria-label': ariaLabel,
}: MenuButtonProps) {
    const id = useId(idProp);

    const items = useMemo(
        () => itemsProp.map((item, index) => ({ ...item, id: `${id}-item-${index}` })),
        [itemsProp, id],
    );

    const { open, setReference, triggerProps, menuProps, itemProps } = useMenuButton({
        items,
        menuId: `${id}-menu`,
        disabled,
        placement,
    });

    // The label and an arrow that says the button opens something. An icon-only button keeps Button's own content,
    // where the label becomes the tooltip and the accessible name.
    const content: ReactNode = iconOnly ? undefined : (
        <>
            {icon && (
                <span aria-hidden data-button-icon>
                    {icon}
                </span>
            )}
            <span data-button-label>{label}</span>
            <span aria-hidden data-button-icon data-menu-button-arrow>
                <SvgExpandMore />
            </span>
        </>
    );

    return (
        <>
            <Button
                {...triggerProps}
                aria-label={ariaLabel}
                disabled={disabled}
                icon={icon}
                iconOnly={iconOnly}
                id={id}
                innerRef={setReference}
                label={label}
                owner={owner || 'menu-button'}
                size={size}
                variant={variant}
                width={width}
            >
                {content}
            </Button>
            {open && (
                <Menu
                    {...menuProps}
                    label={menuLabel || ariaLabel || label}
                    owner="menu-button"
                    style={{ ...scrollListItemsStyle(scrollLimit, items.length), ...menuProps.style }}
                    width={menuWidth}
                >
                    {items.map((item) => (
                        <ListItem
                            {...itemProps(item)}
                            href={item.disabled ? undefined : item.href}
                            key={item.id}
                            label={item.label}
                            leading={isValidElement(item.leading) ? item.leading : undefined}
                            owner="menu-button"
                            subText={item.subText}
                        />
                    ))}
                </Menu>
            )}
        </>
    );
}
