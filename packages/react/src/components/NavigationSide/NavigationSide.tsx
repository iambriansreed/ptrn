import './navigation-side.scss';
import { MouseEvent } from 'react';
import { useId } from '-/hooks/useId';
import { CommonProps } from '-/types/common';

/** One page in a NavigationSide. */
export type NavigationSideItem = {
    /** The link text. Keep it short: a shortened page title. */
    label: string;
    /** Where the link leads. */
    href: string;
    /** Marks the page the reader is on. Mark one item at most. */
    current?: boolean;
    /**
     * The pages under this one. They show while this item or one of its descendants is current, or always with
     * `expandAll`. NavigationSide renders three levels; deeper items are left out.
     *
     * @type Array<NavigationSideItem>
     */
    items?: NavigationSideItem[];
};

export type NavigationSideProps = CommonProps<'aria-label' | 'id' | 'owner'> & {
    /**
     * The pages, top level first. Nest pages with `items`, up to three levels, and mark the reader's page with
     * `current`.
     *
     * @example
     *     [
     *         { label: 'Overview', href: '#overview' },
     *         {
     *             label: 'Eligibility',
     *             href: '#eligibility',
     *             items: [
     *                 { label: 'Who can apply', href: '#who', current: true },
     *                 { label: 'Income limits', href: '#income' },
     *             ],
     *         },
     *         { label: 'How to apply', href: '#apply' },
     *     ];
     *
     * @type Array<NavigationSideItem>
     * @required
     */
    items: NavigationSideItem[];
    /**
     * Shows every level at once instead of only the branch that holds the current page. Use it for a short section
     * where seeing every page helps more than a compact list.
     *
     * @default false
     */
    expandAll?: boolean;
    /**
     * Runs when a link is followed, with the item. Call `event.preventDefault()` to route in a single-page app instead
     * of loading the page.
     *
     * @param item The item whose link was followed.
     * @param event The link's click event.
     */
    onNavigate?: (item: NavigationSideItem, event: MouseEvent<HTMLAnchorElement>) => void;
};

/** The deepest level NavigationSide renders, as USWDS recommends. */
const MAX_DEPTH = 3;

function holdsCurrent(item: NavigationSideItem): boolean {
    return !!item.items?.some((child) => child.current || holdsCurrent(child));
}

/**
 * A vertical list of the pages in a section of a site, nested up to three levels, with the reader's page marked. Only
 * the branch that holds the current page opens, so a long section stays short.
 *
 * Use it beside the content for sub-navigation within a section. For the headings of a single long page, use
 * NavigationInPage; for the trail back up the hierarchy, Breadcrumb.
 *
 * @example
 *     import { NavigationSide } from '@ptrn/react/NavigationSide';
 *
 *     <div style={{ width: 280 }}>
 *         <NavigationSide
 *             items={[
 *                 { label: 'Benefits overview', href: '#overview' },
 *                 {
 *                     label: 'Disability benefits',
 *                     href: '#disability',
 *                     items: [
 *                         { label: 'Eligibility', href: '#eligibility', current: true },
 *                         { label: 'How to apply', href: '#apply' },
 *                         { label: 'After you apply', href: '#after' },
 *                     ],
 *                 },
 *                 { label: 'Retirement benefits', href: '#retirement' },
 *                 { label: 'Survivor benefits', href: '#survivor' },
 *             ]}
 *         />
 *     </div>;
 *
 * @uswds Side navigation
 * @name NavigationSide
 * @phase Stable
 */
export function NavigationSide({
    items,
    expandAll = false,
    onNavigate,
    id: idProp,
    owner,
    'aria-label': ariaLabel = 'Side navigation',
}: NavigationSideProps) {
    const id = useId(idProp);

    const list = (levelItems: NavigationSideItem[], depth: number) => (
        <ul data-level={depth}>
            {levelItems.map((item, index) => {
                const inBranch = holdsCurrent(item);
                const children = depth < MAX_DEPTH && item.items?.length ? item.items : undefined;
                const open = !!children && (expandAll || item.current || inBranch);
                return (
                    <li key={`${depth}-${index}-${item.href}`}>
                        <a
                            aria-current={item.current ? 'page' : undefined}
                            data-current-branch={inBranch || undefined}
                            // Opts out of the global link styles, which would repaint every page in the link color.
                            data-no-link
                            href={item.href}
                            onClick={onNavigate ? (event) => onNavigate(item, event) : undefined}
                        >
                            {item.label}
                        </a>
                        {open && list(children, depth + 1)}
                    </li>
                );
            })}
        </ul>
    );

    if (!items?.length) return null;

    return (
        <nav aria-label={ariaLabel} data-ptrn="navigation-side" data-ptrn-owner={owner || undefined} id={id}>
            {list(items, 1)}
        </nav>
    );
}
