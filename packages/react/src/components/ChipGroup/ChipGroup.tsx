import './chip-group.scss';

import { Chip, ChipProps } from '-/components/Chip';

export type ChipGroupProps = {
    /**
     * Controls the overflow behavior of the chip group. If set to `scroll`, the chip group will be scrollable
     * horizontally. If set to `wrap`, the chip group will wrap to multiple lines as needed.
     *
     * @default wrap
     */
    overflow?: 'scroll' | 'wrap';
    /** Only Chip components should be used as items. */
    items?: ChipProps[];
};
/**
 * A component that manages the layout of a group of chips.
 *
 * @example
 *     import { ChipGroup } from '@ptrn/react/ChipGroup';
 *
 *     <ChipGroup
 *         overflow="scroll"
 *         items={[
 *             { label: 'Chip 1', leadingIcon: <SvgLightbulb />, onClick: () => {}, trailingIcon: <SvgChevronRight /> },
 *             { label: 'Chip 2', leadingIcon: <SvgLocalCafe />, onClick: () => {}, trailingIcon: <SvgChevronRight /> },
 *             { label: 'Chip 3', leadingIcon: <SvgHearing />, onClick: () => {}, trailingIcon: <SvgClose /> },
 *         ]}
 *     />;
 *
 * @name ChipGroup
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Button group
 */
export function ChipGroup({ overflow = 'wrap', items }: ChipGroupProps) {
    return (
        <div data-ptrn="chip-group" data-scroll={overflow === 'scroll' || undefined}>
            {items?.length ? items.map((item, idx) => <Chip {...item} key={item.label ?? idx} />) : null}
        </div>
    );
}
