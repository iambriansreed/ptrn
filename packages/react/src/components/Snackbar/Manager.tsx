import { ReactElement, useRef, useState } from 'react';
import { SnackbarProps, Snackbar } from './Snackbar';
import { createCustomEvent } from '-/utils/createCustomEvent';

const CLEAR_EVENT = 'ptrn-snackbar-clear' as const;

/**
 * The props `sendSnackbar` takes: a Snackbar without the ref, `onClose` optional, and the icon as a rendered element
 * (`<SvgCheck />`), because the props travel through a custom event.
 */
export type SendSnackbarProps = Omit<SnackbarProps, 'icon' | 'innerRef' | 'onClose'> & {
    icon?: ReactElement;
    onClose?: SnackbarProps['onClose'];
};

export type SnackbarManagerProps = {
    /**
     * Default timeout for snackbars sent via the manager (in milliseconds).
     *
     * @default 5000
     */
    defaultTimeout?: number;
};

const SnackbarEvent = createCustomEvent<SendSnackbarProps | string | typeof CLEAR_EVENT>('ptrn-snackbar-event');

/**
 * SnackbarManager is a single use component that listens for snackbar events and displays them to the user.
 *
 * We use a custom event to communicate between components and this manager.
 *
 * We don't store the snackbar props in React.Context to avoid unnecessary re-renders of all components that consume the
 * context. :)
 *
 * @name SnackbarManager
 * @phase Stable
 */
export function SnackbarManager({ defaultTimeout = 5000 }: SnackbarManagerProps) {
    // Each message gets its own key, so a new one replaces the one showing as a new Snackbar and starts its own timeout.
    const [message, setMessage] = useState<{ key: number; props: SendSnackbarProps } | undefined>();
    const sent = useRef(0);
    const { useEventListener } = SnackbarEvent;

    useEventListener((detail) => {
        if (detail === CLEAR_EVENT || !detail) return setMessage(undefined);

        sent.current += 1;
        setMessage({
            key: sent.current,
            props: typeof detail === 'string' ? { text: detail, timeout: defaultTimeout } : detail,
        });
    });

    if (!message) return null;

    const { key, props: snackbarProps } = message;

    return (
        <Snackbar
            key={key}
            {...snackbarProps}
            onClose={() => {
                setMessage(undefined);
                snackbarProps.onClose?.();
            }}
            open={true}
        />
    );
}

export const sendSnackbar = (props: SendSnackbarProps | string) => SnackbarEvent.send(props);

export const clearSnackbar = () => SnackbarEvent.send(CLEAR_EVENT);
