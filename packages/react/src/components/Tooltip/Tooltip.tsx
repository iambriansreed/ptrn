import './tooltip.scss';
import { ReactElement } from 'react';
import { useTooltip } from './useTooltip';
import { Placement } from '-/hooks/useFloating';

export type TooltipTriggerProps = {
    onMouseOver?: () => void;
    onMouseLeave?: () => void;
    onFocus?: () => void;
    onBlur?: () => void;
    /** The tooltip names the trigger by default. A trigger with its own name drops this and keeps the anchor below. */
    'aria-labelledby'?: string;
    /** The tooltip's id. The tooltip finds its trigger by it, so positioning never depends on how the trigger is named. */
    'data-tooltip-trigger'?: string;
};

export type TooltipProps = {
    /**
     * The placement of the tooltip.
     *
     * @default top
     */
    placement?: Extract<Placement, 'bottom' | 'left' | 'right' | 'top'>;
    /** The tooltip content. */
    label: string;
    /**
     * A callback to render the trigger element.
     *
     * @required
     */
    children: (triggerProps: TooltipTriggerProps) => ReactElement;
    /** Determines if the tooltip is disabled. */
    disabled?: boolean;
    /**
     * Determines if the tooltip should hide the tail.
     *
     * @default true
     */
    showTail?: boolean;
};

/**
 * A brief message that gives extra guidance and helps users perform an action if needed.
 *
 * @example
 *     import { Tooltip } from '@ptrn/react/Tooltip';
 *     import { Button } from '@ptrn/react/Button';
 *
 *     <Tooltip label="Saves your work" placement="top">
 *         {(triggerProps) => <Button {...triggerProps}>Save</Button>}
 *     </Tooltip>;
 *
 * @uswds Tooltip
 * @name Tooltip
 * @phase Stable
 */
export function Tooltip({ children, ...options }: TooltipProps) {
    const { triggerProps, tooltip } = useTooltip(options);

    return (
        <>
            {children(triggerProps)}
            {tooltip}
        </>
    );
}
