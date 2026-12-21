import './bottom-navigation.scss';
import { Badge } from '-/components/Badge';
import { TabList, TabListProps, TabOption } from '-/components/TabList';

export type BottomNavigationOption = TabOption & {
    /**
     * Where the destination goes. When every option has one, the bar is a navigation landmark of links, and the current
     * one carries aria-current="page", which is the pattern for app navigation that changes the page.
     */
    href?: string;
};

export type BottomNavigationProps = Pick<TabListProps, 'label' | 'value'> & {
    /** The destinations, three to five. Give each an href to make the bar a list of links instead of tabs. */
    options: BottomNavigationOption[];
    /**
     * Called with the value of the destination the user picks. With links it runs on click and the link still goes to
     * its href; a router can take over there.
     */
    onChange?: (value: string) => void;
    /**
     * Determines how the BottomNavigation will appear.
     *
     * @default flat
     */
    variant?: 'elevated' | 'flat';
    /**
     * If the bottom navigation should render inline or fixed to the bottom of the viewport. A fixed bar holds its
     * height where it is placed, so the end of the page can scroll out from under it, and scrolling to a focused
     * element stops above it.
     *
     * @default inline
     */
    mode?: 'fixed' | 'inline';
};

/**
 * A bar at the bottom of the screen that shows three to five top-level destinations in a mobile application. When every
 * option has an href it is a navigation landmark of links, the current page marked with aria-current="page": use that
 * when a destination changes the page. Without links it is a tab list, as a native app's tab bar is: the arrow keys
 * move between destinations and the view each one shows is yours. With fewer than two options it renders nothing.
 *
 * @example
 *     import { BottomNavigation } from '@ptrn/react/BottomNavigation';
 *
 *     () => {
 *         const [value, setValue] = useState<string>('1');
 *
 *         return (
 *             <BottomNavigation
 *                 variant="elevated"
 *                 mode="inline"
 *                 label="Main navigation"
 *                 value={value}
 *                 onChange={(next) => setValue(next)}
 *                 options={[
 *                     {
 *                         value: '1',
 *                         label: 'Item 1',
 *                         icon: <SvgSettings />,
 *                         iconSelected: <SvgSettingsFill />,
 *                     },
 *                     {
 *                         value: '2',
 *                         label: 'Item 2',
 *                         icon: <SvgCloud />,
 *                         iconSelected: <SvgCloudFill />,
 *                     },
 *                 ]}
 *             />
 *         );
 *     };
 *
 * @name BottomNavigation
 * @phase Stable
 * @ptrnOnly
 */
export function BottomNavigation({
    mode = 'inline',
    variant = 'flat',
    onChange,
    ...tabListProps
}: BottomNavigationProps) {
    const { options, label, value } = tabListProps;
    if (!Array.isArray(options) || options.length < 2) return null;

    const links = options.every((option) => !!option.href);
    const current = options.find((option) => option.value === value)?.value ?? options[0].value;

    const bar = links ? (
        <nav aria-label={label}>
            <ul
                data-hug
                data-links
                data-mode={mode}
                data-ptrn="bottom-navigation"
                data-ptrn-utility="tab-list"
                data-size="large"
                data-variant={variant}
                data-width="hug"
            >
                {options.map((item) => {
                    const isCurrent = item.value === current;
                    const icon = isCurrent ? (item.iconSelected ?? item.icon) : item.icon;
                    return (
                        <li
                            data-current={isCurrent || undefined}
                            data-disabled={item.disabled || undefined}
                            data-value={item.value}
                            key={item.value}
                        >
                            <a
                                aria-current={isCurrent ? 'page' : undefined}
                                aria-disabled={item.disabled || undefined}
                                href={item.href}
                                id={item.id}
                                onClick={(event) => {
                                    // A disabled destination stays in the list, announced as unavailable, and goes nowhere.
                                    if (item.disabled) event.preventDefault();
                                    else onChange?.(item.value);
                                }}
                            >
                                {icon && <span aria-hidden="true">{icon}</span>}
                                <span data-label>{item.label}</span>
                                {item.badge && !item.disabled && (
                                    <>
                                        <span aria-hidden data-badge>
                                            <Badge count={item.badge} size="small" />
                                        </span>
                                        <span data-sr-only>
                                            {`, ${item.badge}${item.badgeLabel ? ` ${item.badgeLabel}` : ''}`}
                                        </span>
                                    </>
                                )}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    ) : (
        <TabList
            data-mode={mode}
            data-ptrn="bottom-navigation"
            data-variant={variant}
            onChange={(next) => onChange?.(next)}
            size="large"
            {...tabListProps}
        />
    );
    if (mode !== 'fixed') return bar;

    return (
        <>
            {bar}
            {/* The fixed bar covers the bottom of the screen; this holds its height, so the page ends above it. */}
            <div aria-hidden="true" data-ptrn-owner="bottom-navigation" data-spacer />
        </>
    );
}
