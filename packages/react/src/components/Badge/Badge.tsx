import './badge.scss';
import { ReactNode } from 'react';

import { tryIntParse } from '-/utils/tryIntPsrse';

export type BadgeProps = {
    /**
     * The count the badge shows. Above 99 it shows '99+'. Without a count only the children render.
     *
     * @example
     *     5;
     *
     * @type number
     */
    count?: number;
    /**
     * The size of the badge.
     *
     * @default small
     */
    size?: 'small' | 'x-small';
    /**
     * The color variant of the badge. success and error are the status colors.
     *
     * @default primary
     */
    color?: 'error' | 'primary' | 'secondary' | 'success';
    /**
     * Whether the badge should have a border that matches the surface color.
     *
     * @default false
     */
    surfaceBorder?: boolean;
    /**
     * The element the badge is attached to.
     *
     * Could be a button, link, or any other element that the badge is associated with.
     *
     * @type
     */
    children?: ReactNode;
};

/**
 * A visual indicator that shows the number of new items within a parent page.
 *
 * @example
 *     import { Badge } from '@ptrn/react/Badge';
 *
 *     <Badge count={5} size="small" color="primary" surfaceBorder={true} />;
 *
 * @exampleDescription This example shows a badge with a count of 5, size small, and primary variant.
 *
 * @name Badge
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Tag
 */
export function Badge({ count: countProp, size = 'small', surfaceBorder, children, color = 'primary' }: BadgeProps) {
    const count: number | null = tryIntParse(countProp);

    if (count === null) return children || null;

    const badge = (
        <sup
            data-attachment={!!children || undefined}
            data-color={color}
            data-ptrn="badge"
            data-size={size}
            data-surface-border={surfaceBorder || undefined}
        >
            {typeof count === 'number' && count > 99 ? '99+' : count}
        </sup>
    );

    if (children) {
        return (
            <span data-attachment-wrapper>
                {children}
                {badge}
            </span>
        );
    }

    return badge;
}
