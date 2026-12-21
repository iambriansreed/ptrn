import './button-group.scss';
import { Button, ButtonProps } from '-/components/Button/Button';
import { ElementProps } from '-/types/common';

export type ButtonGroupProps = {
    /**
     * The buttons, in reading order. Each one takes the props of a Button, so a link styled as a button (`as: 'a'`)
     * works too. A button with no variant is primary.
     *
     * @required
     */
    buttons: ButtonProps[];
    /**
     * `default` spaces the buttons apart and stacks them on narrow screens. `segmented` joins them edge to edge in one
     * row, like USWDS's segmented button group. Segmented is a look, not a selection control: use SegmentedControl when
     * one option stays chosen.
     *
     * @default default
     */
    variant?: 'default' | 'segmented';
    /**
     * `hug` sizes each button to its label. `fill` stretches the group to its container and shares the row equally
     * between the buttons.
     *
     * @default hug
     */
    width?: 'fill' | 'hug';
    /**
     * Where the buttons sit in the row. `spread` pushes the first and last buttons to the two ends, the usual Back and
     * Continue layout of a step in a form.
     *
     * @default start
     */
    align?: 'end' | 'spread' | 'start';
    /**
     * Pins the group to the bottom of the viewport on a raised bar, so its actions stay on screen while the page
     * scrolls. This was ButtonDock's fixed mode.
     *
     * @default false
     */
    docked?: boolean;
};

/**
 * A row of related buttons, as a list. The default group spaces the buttons apart and stacks them on narrow screens;
 * the segmented group joins them edge to edge. A docked group stays at the bottom of the viewport.
 *
 * Follows the USWDS button group (`usa-button-group`): a `ul` with one `li` per button.
 *
 * @example
 *     import { ButtonGroup } from '@ptrn/react/ButtonGroup';
 *
 *     <ButtonGroup
 *         buttons={[
 *             { label: 'Back', variant: 'secondary' },
 *             { label: 'Continue', type: 'submit' },
 *         ]}
 *     />;
 *
 * @uswds Button group
 * @name ButtonGroup
 * @phase Stable
 */
export function ButtonGroup({
    buttons,
    variant = 'default',
    width = 'hug',
    align = 'start',
    docked = false,
    ...props
}: ElementProps<ButtonGroupProps, 'ul'>) {
    return (
        <ul
            {...props}
            data-align={align}
            data-docked={docked || undefined}
            data-ptrn="button-group"
            data-variant={variant}
            data-width={width}
        >
            {buttons.map((button, index) => (
                <li data-button-group-item key={index}>
                    <Button
                        {...{
                            size: 'medium',
                            variant: 'primary',
                            ...button,
                            width: width === 'fill' ? 'fill' : button.width,
                        }}
                    />
                </li>
            ))}
        </ul>
    );
}
