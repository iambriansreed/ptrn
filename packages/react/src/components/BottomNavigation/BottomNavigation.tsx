import './bottom-navigation.scss';
import { TabList, TabListProps } from '-/components/TabList';

export type BottomNavigationProps = Pick<TabListProps, 'label' | 'onChange' | 'options' | 'value'> & {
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
 * A bar at the bottom of the screen that shows three to five top-level destinations in a mobile application. It is a
 * tab list, as a native app's tab bar is: the arrow keys move between destinations and the view each one shows is
 * yours. With fewer than two options it renders nothing.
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
export function BottomNavigation({ mode = 'inline', variant = 'flat', ...tabListProps }: BottomNavigationProps) {
    if (!Array.isArray(tabListProps.options) || tabListProps.options.length < 2) return null;

    const bar = (
        <TabList data-mode={mode} data-ptrn="bottom-navigation" data-variant={variant} size="large" {...tabListProps} />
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
