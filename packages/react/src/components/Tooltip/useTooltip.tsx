import './tooltip.scss';
import { ReactElement, useEffect, useRef, useState } from 'react';
import { TooltipProps, TooltipTriggerProps } from './Tooltip';
import { Portal } from '-/components/Portal';
import { useFloating } from '-/hooks/useFloating';
import { useId } from '-/hooks/useId';
import { touchedRecently, watchTouch } from '-/utils/touch';

export type UseTooltipOptions = Omit<TooltipProps, 'children'> & {
    /**
     * Whether the tooltip names its trigger. When it does (the default), the trigger gets aria-labelledby for it, so
     * the tooltip is always in the page. When it only repeats text the trigger already holds, pass false: the tooltip
     * is hidden from assistive technology, so the text is not read twice, and added the first time it shows.
     *
     * @default true
     */
    labelsTrigger?: boolean;
};

/**
 * The wiring of a Tooltip, for a component that renders the trigger itself: spread `triggerProps` on the trigger and
 * render `tooltip` beside it. The trigger stays the same element whether the tooltip is on or off, which a wrapping
 * Tooltip only manages while its disabled prop stays the same.
 */
export function useTooltip({
    placement = 'top',
    label,
    disabled = false,
    showTail = true,
    labelsTrigger = true,
}: UseTooltipOptions): { triggerProps: TooltipTriggerProps; tooltip: ReactElement | null } {
    const id = useId();
    const [show, setShow] = useState(false);
    // Until the first show, a tooltip that names nothing is left out of the page, so a long list of items that each
    // might need one adds no elements for those that never do.
    const [mounted, setMounted] = useState(labelsTrigger);

    const arrowRef = useRef<HTMLElement | null>(null);

    const { floatingStyles, middlewareData, elements } = useFloating({
        placement,
        strategy: 'fixed',
        offsetOptions: showTail ? 8 : 4,
        arrowRef,
        hide: !show,
        refWidth: false,
    });

    useEffect(watchTouch, []);

    if (!label || disabled) return { triggerProps: {}, tooltip: null };

    // A tap fires mouseover and focus too, but never the mouseleave that would hide the tooltip, so on touch it would
    // stay up after the tap and ride along while the page scrolls. Hover help is for pointers that hover.
    const open = () => {
        if (touchedRecently()) return;
        setMounted(true);
        setShow(true);
    };
    const close = () => setShow(false);

    return {
        triggerProps: {
            onMouseOver: open,
            onMouseLeave: close,
            onFocus: open,
            onBlur: close,
            ...(labelsTrigger && { 'aria-labelledby': id }),
            'data-tooltip-trigger': id,
        },
        tooltip: mounted ? (
            <Portal>
                <div
                    aria-hidden={labelsTrigger ? undefined : true}
                    data-placement={middlewareData?.offset?.placement}
                    data-ptrn="tooltip"
                    id={id}
                    ref={(node) => {
                        elements.setFloating(node);
                        elements.setReference(document.querySelector<HTMLElement>(`[data-tooltip-trigger="${id}"]`));
                    }}
                    role="tooltip"
                    style={floatingStyles}
                >
                    <span data-text>{label}</span>
                    <span
                        aria-hidden
                        data-arrow
                        ref={(node) => {
                            arrowRef.current = node;
                        }}
                        style={{
                            zIndex: 'var(--z-index-tooltip-popover)',
                            opacity: showTail ? 1 : 0,
                            left: middlewareData.arrow?.x != null ? `${middlewareData.arrow?.x}px` : '',
                            top: middlewareData.arrow?.y != null ? `${middlewareData.arrow?.y}px` : '',
                        }}
                    />
                </div>
            </Portal>
        ) : null,
    };
}
