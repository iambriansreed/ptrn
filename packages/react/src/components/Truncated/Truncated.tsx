import { ElementType, SyntheticEvent } from 'react';
import { useTooltip } from '-/components/Tooltip/useTooltip';
import { ElementConstructorProps } from '-/types/common';

export type TruncatedProps<As extends ElementType = ElementType> = {
    /**
     * The element type to render as.
     *
     * @default span
     */
    as?: As;
    /**
     * The content to render.
     *
     * @example
     *     Some really long text that might be truncated when displayed in a small container.
     *
     * @type string
     * @required
     */
    children: string;
    /**
     * The label to display in the tooltip when the text is truncated.
     *
     * If not provided, the children will be used as the label.
     */
    label?: string;
};

/**
 * A utility component that shows the full text in a tooltip on hover when the text is truncated.
 *
 * @example
 *     import { Truncated } from '@ptrn/react/Truncated';
 *
 *     <div style={{ width: 160 }}>
 *         <Truncated>Harbor Point State Park and Marine Preserve</Truncated>
 *     </div>;
 *
 * @name Truncated
 * @phase Utility
 */
export function Truncated<As extends ElementType = ElementType>({
    children,
    label,
    ...props
}: ElementConstructorProps<As, 'children'> & TruncatedProps<As>) {
    const { triggerProps, tooltip } = useTooltip({ label: label || children, labelsTrigger: false });

    // Measured when the pointer or focus arrives, as the web components and Fluent UI's overflow tooltips do, not
    // watched: the text stays the same element whether or not it is cut short, and a box that narrowed after the text
    // rendered (a menu reaching its width, a resized window) is measured as it is now. The text in the page is already
    // the full text, so the tooltip only shows it and does not name the text.
    const ifCutShort = (show?: () => void) => (event: SyntheticEvent<HTMLElement>) => {
        const { scrollWidth, clientWidth } = event.currentTarget;
        if (scrollWidth > clientWidth) show?.();
    };

    return (
        <>
            <span
                {...props}
                data-truncated
                {...triggerProps}
                onFocus={ifCutShort(triggerProps.onFocus)}
                onMouseOver={ifCutShort(triggerProps.onMouseOver)}
            >
                {children}
            </span>
            {tooltip}
        </>
    );
}
