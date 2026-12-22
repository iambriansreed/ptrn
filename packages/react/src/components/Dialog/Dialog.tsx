import './dialog.scss';
import { FocusTrap } from 'focus-trap-react';
import { ReactNode, useCallback, useEffect, useRef } from 'react';
import { tabbable } from 'tabbable';
import { Portal, PortalProps } from '-/components/Portal';
import { Scrim } from '-/components/Scrim';
import { useId } from '-/hooks/useId';
import { useIsomorphicEffect } from '-/hooks/useIsomorphicEffect';
import { CommonProps, ElementProps, SetRef } from '-/types/common';

/** An element to focus, or a function that returns one when it is needed. */
export type DialogReturnFocus = HTMLElement | (() => HTMLElement | null | undefined) | null;

export type DialogProps = CommonProps<'id' | 'owner'> &
    Pick<PortalProps, 'container'> & {
        /** The content of the dialog. */
        children?: ReactNode;
        /** A ref to the dialog element. */
        innerRef?: SetRef<HTMLDivElement>;
        /**
         * If the dialog should appear.
         *
         * @default false
         */
        open?: boolean;
        /**
         * Function to call when the dialog is closed.
         *
         * @type () => void
         * @required
         */
        onClose: () => void;
        /**
         * The placement of the dialog on the screen.
         *
         * @default center
         */
        placement?: 'bottom' | 'center' | 'left' | 'right' | 'top';
        /**
         * Whether the dialog should have a scrim behind it.
         *
         * @default true
         */
        showScrim?: boolean;
        /**
         * If the dialog should take the full width of the screen.
         *
         * @default false
         */

        widthFull?: boolean;
        /**
         * If focus trapping should be disabled. Generally this should not be disabled as dialogs should always trap
         * focus.
         *
         * @default false
         */
        disableFocusTrap?: boolean;
        /**
         * Where focus goes when the dialog closes, instead of back to the element that opened it: an element, or a
         * function that returns one when the dialog closes. Use it when the action in the dialog disables or removes
         * its opener (deleting the row whose button opened it), since focus cannot return there and would fall to the
         * page. When it gives nothing, focus returns to the opener.
         */
        returnFocus?: DialogReturnFocus;
    };

/**
 * Where focus goes when the dialog opens: the first control in it that is not a close button (one marked
 * `data-dialog-close`) or marked `data-dialog-no-initial-focus` (a destructive action, so Enter on open cannot delete
 * anything), or the box itself when there is no other. A close button focused on open is read out before anything the
 * dialog says, and shows its tooltip without anyone asking; it stays one Tab away. The box is named by the heading, so
 * a screen reader announces the dialog. `tabbable` is what focus-trap finds controls with.
 */
function initialFocus(box: HTMLElement) {
    return (
        tabbable(box).find((element) => !element.closest('[data-dialog-close], [data-dialog-no-initial-focus]')) ?? box
    );
}

const resolveReturnFocus = (returnFocus: DialogReturnFocus | undefined) =>
    (typeof returnFocus === 'function' ? returnFocus() : returnFocus) || undefined;

/**
 * Dialogs display important information that users need to acknowledge. They appear over the interface and may block
 * further interactions until an action is selected.
 *
 * The Modal component is a higher-level component built on top of Dialog that includes the standard dialog interface
 * and behavior.
 *
 * The dialog needs an accessible name: pass `aria-labelledby` with the id of its heading, or `aria-label`.
 *
 * When it opens, focus goes to the first control inside, passing over a close button marked `data-dialog-close`, or to
 * the dialog itself when there is no other control. Mark your close button so it is not the first thing read out.
 *
 * Also known as: Tray, Drawer, Flyout, Sheet
 *
 * @example
 *     import { Dialog } from '@ptrn/react/Dialog';
 *
 *     () => {
 *         const [open, setOpen] = useState(false);
 *
 *         return (
 *             <>
 *                 <Button label="Open dialog" onClick={() => setOpen(true)} />
 *                 <Dialog aria-labelledby="dialog-title" onClose={() => setOpen(false)} open={open}>
 *                     <div style={{ padding: 'var(--usa-spacing-2)' }}>
 *                         <Flex align="center" justify="space-between">
 *                             <h1 id="dialog-title">Dialog title</h1>
 *                             <Button
 *                                 data-dialog-close
 *                                 icon={<SvgClose />}
 *                                 iconOnly
 *                                 label="Close dialog"
 *                                 onClick={() => setOpen(false)}
 *                                 variant="tertiary"
 *                             />
 *                         </Flex>
 *                         <p>This is the content of the dialog.</p>
 *                         <Button label="Cancel" onClick={() => setOpen(false)} variant="secondary" />
 *                     </div>
 *                 </Dialog>
 *             </>
 *         );
 *     };
 *
 * @uswds Modal
 * @name Dialog
 * @phase Stable
 */
export function Dialog({
    children,
    innerRef,
    onClose,
    open = false,
    placement = 'center',
    showScrim = true,
    widthFull = false,
    id: idProp,
    owner,
    container,
    disableFocusTrap,
    returnFocus,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-description': ariaDescription,
    ...containerProps
}: ElementProps<DialogProps, 'div'>) {
    const id = useId(idProp);
    const boxRef = useRef<HTMLDivElement | null>(null);

    const handleKeyDown = useCallback((e: KeyboardEvent) => open && e.key === 'Escape' && onClose(), [onClose, open]);

    // focus-trap reads its options once, when the trap is made, and returns focus a tick after the dialog unmounts, so
    // it reads returnFocus through this ref. A layout effect keeps the ref current before the dialog's own cleanup
    // below runs, so a returnFocus given in the render that closes the dialog is the one used.
    const returnFocusRef = useRef(returnFocus);
    const disableFocusTrapRef = useRef(disableFocusTrap);
    useIsomorphicEffect(() => {
        returnFocusRef.current = returnFocus;
        disableFocusTrapRef.current = disableFocusTrap;
    }, [returnFocus, disableFocusTrap]);

    // Without a trap nothing returns focus, so the dialog moves it to returnFocus itself when it closes.
    useEffect(() => {
        if (!open) return undefined;
        return () => {
            if (disableFocusTrapRef.current) resolveReturnFocus(returnFocusRef.current)?.focus();
        };
    }, [open]);

    useEffect(() => {
        document.documentElement.style.overflow = open ? 'hidden' : '';
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.documentElement.style.overflow = '';
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleKeyDown, open]);

    return (
        open && (
            <Portal container={container}>
                <div
                    {...containerProps}
                    data-contained={!!container || undefined}
                    data-placement={placement}
                    data-ptrn="dialog"
                    data-ptrn-owner={owner || undefined}
                    id={id}
                    ref={innerRef}
                    role="presentation"
                >
                    <FocusTrap
                        active={!disableFocusTrap}
                        focusTrapOptions={{
                            clickOutsideDeactivates: true,
                            fallbackFocus: () => boxRef.current!,
                            initialFocus: () => initialFocus(boxRef.current!),
                            setReturnFocus: (opener) => resolveReturnFocus(returnFocusRef.current) ?? opener,
                        }}
                    >
                        {/* aria-description is an ARIA 1.3 global property that the lint's ARIA data does not know yet. */}
                        {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
                        <div
                            aria-describedby={ariaDescribedBy}
                            aria-description={ariaDescription}
                            aria-label={ariaLabel}
                            aria-labelledby={ariaLabelledBy}
                            aria-modal="true"
                            data-dialog-box
                            data-width-full={widthFull}
                            ref={(node) => {
                                boxRef.current = node;
                            }}
                            role="dialog"
                            tabIndex={-1}
                        >
                            {children}
                        </div>
                    </FocusTrap>
                </div>
                <Scrim
                    contained={!!container || undefined}
                    onClick={() => onClose()}
                    owner="dialog"
                    visible={showScrim !== false}
                />
            </Portal>
        )
    );
}
