import { SvgChevronRight } from '@ptrn/icons/ChevronRight';
import { SvgMoreHoriz } from '@ptrn/icons/MoreHoriz';
import { MenuButton } from '-/components/MenuButton';
import { ScrollListItemsStyleProps } from '-/utils/scrollListItemsStyle';

export type BreadcrumbItem = {
    /** The text of the crumb. */
    label: string;
    /** Where the crumb leads. */
    href: string;
};

export type BreadcrumbDropdownProps = ScrollListItemsStyleProps & {
    /** The pages folded into the menu. */
    items: BreadcrumbItem[];
    /** The id of the breadcrumb, which the button and menu ids derive from. */
    id: string;
};

/**
 * The folded middle of a long trail: a MenuButton that lists the hidden pages as links. Focus moves into the menu while
 * it is open, the arrows move it, and Escape returns it to the button.
 */
export function BreadcrumbDropdown({ items, id, scrollLimit }: BreadcrumbDropdownProps) {
    const label = `${items.length} more pages`;

    return (
        <li>
            <MenuButton
                icon={<SvgMoreHoriz />}
                iconOnly
                id={`${id}-more`}
                items={items.map(({ label: pageLabel, href }) => ({ label: pageLabel, href }))}
                label={`Show ${label}`}
                menuLabel={label}
                menuWidth="fit-content"
                owner="breadcrumb"
                scrollLimit={scrollLimit}
                size="small"
                variant="tertiary"
            />
            <SvgChevronRight aria-hidden />
        </li>
    );
}
