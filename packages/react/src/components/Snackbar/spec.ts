import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'Snackbar',
    summary: 'A brief message about something the user did, shown over the page until it is dismissed or times out.',
    anatomy: [
        { part: 'container', description: 'Rendered in a portal at the end of the document while open.' },
        {
            part: 'content',
            role: 'alert',
            description: 'The icon, the text and the dismiss button. Holds focus while open when focusTrap is set.',
        },
        { part: 'icon', description: 'Optional, decorative.' },
        { part: 'text', description: 'The message, wrapping onto more lines when it does not fit.' },
        {
            part: 'dismiss button',
            role: 'button',
            description: 'Labelled "Dismiss" unless closeButtonLabel says otherwise; calls onClose.',
        },
    ],
    keyboard: [
        {
            keys: ['Tab', 'Shift+Tab'],
            description: 'With focusTrap, stay within the snackbar while it is open.',
        },
        { keys: ['Enter', 'Space'], description: 'On the dismiss button, dismiss the snackbar.' },
    ],
    accessibility: {
        roles: 'The content is role alert, so the text is announced when it appears. The icon is aria-hidden.',
        labels: 'The text is the message. The dismiss button has a visible label.',
        focus: 'Focus stays where it was when the snackbar opens: the text is announced through the alert role, as a status message should be, without taking focus. focusTrap moves focus into the snackbar and holds it there, for a message that asks for a decision or carries an action the user should not miss. A snackbar with no dismiss button and no timeout cannot be dismissed, so give it one of the two.',
        targetSize: 44,
    },
    behaviors: [
        { id: 'closed-by-default', description: 'Nothing renders until open is true.' },
        { id: 'shows-text', description: 'With open true, the text renders in an alert.' },
        { id: 'dismiss-button', description: 'The dismiss button calls onClose, and closeButtonLabel renames it.' },
        { id: 'no-dismiss-button', description: 'closeButton false renders no button.' },
        {
            id: 'auto-dismiss',
            description:
                'With a timeout, onClose is called once that many milliseconds after the snackbar opens; re-rendering while it is open does not restart the wait.',
        },
        { id: 'icon-decorative', description: 'The icon renders aria-hidden.' },
        { id: 'focus-moves-in', description: 'With focusTrap, focus moves into the snackbar when it opens.' },
        {
            id: 'focus-stays',
            description: 'By default, focus stays where it was and the text is still announced as an alert.',
        },
        {
            id: 'managed',
            description:
                'sendSnackbar shows a snackbar through SnackbarManager, a string is its text, and clearSnackbar removes it.',
        },
        { id: 'axe-clean', description: 'An open snackbar passes axe-core.' },
    ],
};
