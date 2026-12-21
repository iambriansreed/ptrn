import './list.scss';
import { isValidElement, ReactNode } from 'react';
import { ElementProps, SetRef } from '-/types/common';
import { ColorVariant } from '-/utils/colorVariants';

export type ListEntry = {
    /**
     * The text of the item. With a description it reads as the item's title.
     *
     * @required
     */
    label: ReactNode;
    /** Supporting text under the label. */
    description?: ReactNode;
    /**
     * An icon in place of the bullet, for this item only. It overrides the list's icon.
     *
     * @type PtrnIcon
     */
    icon?: ReactNode;
    /** The color of this item's icon. It overrides the list's iconColor. */
    iconColor?: ColorVariant;
    /**
     * What the icon means, for screen readers. The icon itself is hidden from them, so set this when the icon says
     * something the label doesn't, such as "Allowed" on a check or "Not allowed" on a cross.
     */
    iconLabel?: string;
};

export type ListProps = {
    /**
     * The items of the list.
     *
     * @example
     *     [
     *         { label: 'Bring your application number' },
     *         { label: 'Arrive 15 minutes early' },
     *         { label: 'Wear a mask if you feel unwell' },
     *     ];
     *
     * @type Array<ListEntry>
     * @required
     */
    items: ListEntry[];
    /**
     * Numbers the items (an `ol`) instead of bulleting them (a `ul`). Use it when the order matters, like steps.
     *
     * @default false
     */
    ordered?: boolean;
    /**
     * How the list is drawn. `unstyled` drops the bullets or numbers and the indent, for lists that are visually a
     * stack.
     *
     * @default default
     */
    variant?: 'default' | 'unstyled';
    /**
     * An icon in place of every bullet. An item's own icon wins over it.
     *
     * @type PtrnIcon
     */
    icon?: ReactNode;
    /**
     * The color of the icons.
     *
     * @default primary
     */
    iconColor?: ColorVariant;
    /**
     * The size of the icons and the text beside them.
     *
     * @default medium
     */
    size?: 'large' | 'medium' | 'small';
    /** A ref to the list element. */
    innerRef?: SetRef<HTMLElement>;
};

/**
 * A bulleted or numbered list, styled to the type scale. Give it an icon and the bullets become icons: a checklist of
 * what to bring, the dos and don'ts of a form, the steps of a process.
 *
 * @example
 *     import { List } from '@ptrn/react/List';
 *     import { SvgCheckCircle } from '@ptrn/icons/CheckCircle';
 *
 *     <List
 *         icon={<SvgCheckCircle />}
 *         iconColor="success"
 *         items={[
 *             { label: 'Your application number' },
 *             { label: 'A government-issued photo ID' },
 *             { label: 'Proof of address from the last 60 days' },
 *         ]}
 *     />;
 *
 * @uswds List, Icon list
 * @name List
 * @phase Stable
 */
export function List({
    items,
    ordered = false,
    variant = 'default',
    icon,
    iconColor = 'primary',
    size = 'medium',
    innerRef,
    ...props
}: ElementProps<ListProps, 'ul'>) {
    const As = ordered ? 'ol' : 'ul';
    const hasIcons = isValidElement(icon) || items.some((item) => isValidElement(item.icon));

    return (
        <As
            {...props}
            data-icons={hasIcons || undefined}
            data-ptrn="list"
            data-size={size}
            data-variant={variant}
            ref={innerRef}
        >
            {items.map((item, index) => {
                const itemIcon = isValidElement(item.icon) ? item.icon : isValidElement(icon) ? icon : null;
                return (
                    <li data-color={hasIcons ? (item.iconColor ?? iconColor) : undefined} key={index}>
                        {hasIcons && (
                            <span aria-hidden="true" data-list-icon>
                                {itemIcon}
                            </span>
                        )}
                        <span data-list-content>
                            {item.iconLabel && <span data-sr-only>{`${item.iconLabel}: `}</span>}
                            <span data-list-label data-title={item.description ? true : undefined}>
                                {item.label}
                            </span>
                            {item.description && <span data-list-description>{item.description}</span>}
                        </span>
                    </li>
                );
            })}
        </As>
    );
}
