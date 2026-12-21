import { Avatar, AvatarProps, SizeVariant } from '-/components/Avatar';
import { ListItem } from '-/components/ListItem';
import { Menu } from '-/components/Menu';
import { Portal } from '-/components/Portal';
import { useMenuButton } from '-/hooks/useMenuButton';
import { scrollListItemsStyle } from '-/utils/scrollListItemsStyle';
import { useIds } from '-/utils/useIds';

export type AvatarGroupOverflowProps = {
    /** The number of overflow avatars */
    overflow: number;
    /** The size of the avatar group */
    size: SizeVariant;
    /** The avatars in the overflow */
    items: AvatarProps[];
};

/**
 * The "+3" at the end of a group: a menu button, styled as an avatar, listing the people who did not fit. It uses the
 * MenuButton behavior through `useMenuButton`, since its trigger is an avatar rather than a Button.
 */
export function AvatarGroupOverflow({ items: itemsProp, overflow, size }: AvatarGroupOverflowProps) {
    const items = useIds(`avatar-overflow`, itemsProp);
    const label = `${overflow} more avatar${overflow > 1 ? 's' : ''}`;

    const { open, setReference, triggerProps, menuProps, itemProps } = useMenuButton({
        items,
        menuId: `avatar-overflow-menu-${items[0]?.id}`,
    });

    return (
        <>
            <button
                {...triggerProps}
                data-ptrn="avatar"
                data-ptrn-owner="avatar-overflow"
                data-size={size}
                ref={setReference}
                type="button"
            >
                <span data-overflow-count>+{overflow}</span>
                <span data-sr-only>{` more avatar${overflow > 1 ? 's' : ''}`}</span>
            </button>
            {open && (
                <Portal>
                    <Menu
                        {...menuProps}
                        label={label}
                        style={{
                            ...menuProps.style,
                            ...scrollListItemsStyle(5, items.length),
                            '--list-item-height': `var(--usa-spacing-6)`,
                        }}
                        width="fit-content"
                    >
                        {items.map((item, index) => (
                            <ListItem
                                {...itemProps(item)}
                                aria-label={item.name}
                                key={index}
                                label={item.name}
                                leading={<Avatar {...item} hideTooltip size="small" />}
                            />
                        ))}
                    </Menu>
                </Portal>
            )}
        </>
    );
}
