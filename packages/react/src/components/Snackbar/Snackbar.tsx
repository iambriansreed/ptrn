import './snackbar.scss';
import { FocusTrap } from 'focus-trap-react';
import { ReactNode, isValidElement, useEffect, useRef } from 'react';
import { Button } from '-/components/Button';
import { Portal } from '-/components/Portal';
import { useId } from '-/hooks/useId';
import { CommonProps, SetRef } from '-/types/common';

export type SnackbarProps = CommonProps<'id'> & {
    /**
     * Text to be shown in the snackbar
     *
     * @required
     */
    text: string;
    /**
     * Whether to show a close button on the snackbar.
     *
     * Since there is no default timeout, this is true by default. You can provide a timeout to auto-dismiss the
     * snackbar in addition to the close button.
     *
     * @default true
     */
    closeButton?: boolean;
    /**
     * Label for the close button.
     *
     * @default Dismiss
     */
    closeButtonLabel?: string;
    /**
     * The icon of the button.
     *
     * @type PtrnIcon
     */
    icon?: ReactNode;
    /**
     * Callback when the snackbar is dismissed
     *
     * @required
     */
    onClose: () => void;
    /**
     * Time in milliseconds after which the snackbar will auto dismiss.
     *
     * If no timeout is provided, and closeButton is set to false the snackbar will not be dismissable.
     */
    timeout?: number;
    /**
     * If the snackbar is open or not.
     *
     * @default false
     */
    open?: boolean;
    /** A ref to the snackbar element. */
    innerRef?: SetRef<HTMLDivElement>;
    /**
     * Moves focus into the snackbar when it opens and holds it there until the snackbar is dismissed.
     *
     * Leave it off (the default) for a status message, like "Saved" or "Invitation sent": the snackbar is an alert, so
     * the text is announced without moving focus, and the user keeps working. Set it only when the snackbar asks for a
     * decision or carries an action the user should not miss, and give it a dismiss button.
     *
     * @default false
     */
    focusTrap?: boolean;
};

/**
 * Snackbars provide brief feedback about user actions.
 *
 * Focus stays where it was when a snackbar opens: the snackbar is an alert, so its text is announced without moving
 * focus, as a status message should be. Set `focusTrap` to move focus into the snackbar and hold it there until it is
 * dismissed, which interrupts the user's workflow, so keep that for a message that needs a decision or
 * acknowledgement.
 *
 * #### Inline
 *
 * Render the Snackbar inside the component that triggers it and control visibility with local state or props. This is
 * simple and useful for small or isolated components, but can lead to duplicate snackbars or inadvertent render loops
 * if state is not managed carefully.
 *
 * #### Managed
 *
 * Render `<SnackbarManager />` (from `@ptrn/react/Snackbar/Manager`) once near the root of the app, then call
 * `sendSnackbar` and `clearSnackbar` from anywhere. This lets any part of the app show a snackbar without prop
 * drilling, and a new message replaces the one showing, so two never stack.
 *
 * @example
 *     import { Snackbar } from '@ptrn/react/Snackbar';
 *     import { Button } from '@ptrn/react/Button';
 *     import { sendSnackbar } from '@ptrn/react/Snackbar/Manager';
 *
 *     () => {
 *         const [snackbarOpen, setSnackbarOpen] = useState(false);
 *
 *         return (
 *             <>
 *                 // -- inline snackbar
 *                 <Button label="Show snackbar" onClick={() => setSnackbarOpen(true)} size="medium" title="Snackbar" />
 *                 <Snackbar text="Your changes are saved" open={snackbarOpen} onClose={() => setSnackbarOpen(false)} />
 *                 // -- managed snackbar
 *                 <Button
 *                     label="Show managed snackbar"
 *                     onClick={() => sendSnackbar({ text: 'Saved', timeout: 5000 })}
 *                 />
 *             </>
 *         );
 *     };
 *
 * @name Snackbar
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Alert
 */
export function Snackbar({
    id: propId,
    text,
    timeout,
    closeButton = true,
    closeButtonLabel = 'Dismiss',
    icon,
    onClose,
    open = false,
    innerRef,
    focusTrap = false,
}: SnackbarProps) {
    const id = useId(propId);
    const boxRef = useRef<HTMLDivElement | null>(null);

    // The timeout calls the latest onClose without depending on it: a parent that re-renders with a new onClose
    // function (an inline arrow, say) would otherwise restart the wait on every render and could keep the snackbar open.
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!open || !timeout) return undefined;
        const timer = setTimeout(() => onCloseRef.current?.(), timeout);
        return () => clearTimeout(timer);
    }, [open, timeout]);

    if (!open) return null;

    return (
        <Portal>
            <div aria-live="off" data-ptrn="snackbar" id={id} ref={innerRef}>
                <FocusTrap
                    active={focusTrap}
                    focusTrapOptions={{
                        clickOutsideDeactivates: true,
                        fallbackFocus: () => boxRef.current!,
                    }}
                >
                    <div data-snackbar-content key={id} ref={boxRef} role="alert" tabIndex={-1}>
                        <div data-snackbar-icon-text>
                            {!!icon && isValidElement(icon) && (
                                <span aria-hidden={true} data-snackbar-icon>
                                    {icon}
                                </span>
                            )}
                            {/* Wraps rather than truncating: a tooltip with the rest of the text is out of reach
                                on a phone, and a snackbar is gone before anyone could hover it anyway. */}
                            <span data-label>{text}</span>
                        </div>
                        {closeButton && <Button label={closeButtonLabel} onClick={onClose} variant="tertiary" />}
                    </div>
                </FocusTrap>
            </div>
        </Portal>
    );
}
