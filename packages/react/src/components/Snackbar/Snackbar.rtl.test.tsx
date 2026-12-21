import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { clearSnackbar, sendSnackbar, SnackbarManager } from './Manager';
import { Snackbar } from './Snackbar';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { act, render, screen, waitFor } from '-/rtl/util';

describe('Snackbar (RTL)', () => {
    it('renders', () => {
        render(<Snackbar onClose={() => {}} open text="Saved" />);

        expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    // The message was cut to one line with the rest in a tooltip, which is out of reach on a phone.
    it('wraps a long message instead of cutting it short', () => {
        const LONG = 'Your changes are saved, and everyone on the project can see them now.';
        render(<Snackbar onClose={() => {}} open text={LONG} />);

        const message = screen.getByText(LONG);
        expect(message).toHaveAttribute('data-label');
        expect(message).not.toHaveAttribute('data-truncated');
        expect(message.closest('[data-truncated]')).toBeNull();
    });
});

describeBehaviors(spec, {
    'closed-by-default': () => {
        render(<Snackbar onClose={() => {}} text="Saved" />);

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    },
    'shows-text': () => {
        render(<Snackbar onClose={() => {}} open text="Saved" />);

        expect(screen.getByRole('alert')).toHaveTextContent('Saved');
        expect(document.querySelector('[data-ptrn="snackbar"]')?.parentElement).toBe(document.body);
    },
    'dismiss-button': async () => {
        const user = userEvent.setup();
        const onClose = jest.fn();
        const { rerender } = render(<Snackbar onClose={onClose} open text="Saved" />);

        await user.click(screen.getByRole('button', { name: 'Dismiss' }));
        expect(onClose).toHaveBeenCalledTimes(1);

        rerender(<Snackbar closeButtonLabel="Got it" onClose={onClose} open text="Saved" />);
        expect(screen.getByRole('button', { name: 'Got it' })).toBeInTheDocument();
    },
    'no-dismiss-button': () => {
        render(<Snackbar closeButton={false} onClose={() => {}} open text="Saved" timeout={1000} />);

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    },
    'auto-dismiss': () => {
        jest.useFakeTimers();
        try {
            const onClose = jest.fn();
            const { rerender } = render(<Snackbar onClose={onClose} open text="Saved" timeout={2000} />);

            act(() => jest.advanceTimersByTime(1999));
            expect(onClose).not.toHaveBeenCalled();
            act(() => jest.advanceTimersByTime(1));
            expect(onClose).toHaveBeenCalledTimes(1);

            // A parent that re-renders with a new onClose (an inline arrow) used to restart the wait every render, so a
            // parent re-rendering faster than the timeout kept the snackbar open for good.
            const latest = jest.fn();
            rerender(<Snackbar onClose={() => onClose()} open={false} text="Saved" timeout={2000} />);
            rerender(<Snackbar onClose={() => onClose()} open text="Saved" timeout={2000} />);
            for (let elapsed = 0; elapsed < 1500; elapsed += 500) {
                act(() => jest.advanceTimersByTime(500));
                rerender(<Snackbar onClose={() => onClose()} open text="Saved" timeout={2000} />);
            }
            rerender(<Snackbar onClose={latest} open text="Saved" timeout={2000} />);
            act(() => jest.advanceTimersByTime(500));
            // The wait ran from opening, and the latest onClose is the one called.
            expect(latest).toHaveBeenCalledTimes(1);
            expect(onClose).toHaveBeenCalledTimes(1);
        } finally {
            jest.useRealTimers();
        }
    },
    'icon-decorative': () => {
        render(<Snackbar icon={<svg data-testid="icon" />} onClose={() => {}} open text="Saved" />);

        expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    },
    'focus-moves-in': async () => {
        // Without a dismiss button there is nothing tabbable, so the trap must fall back to the content itself.
        render(<Snackbar closeButton={false} focusTrap onClose={() => {}} open text="Saved" timeout={5000} />);

        await waitFor(() => expect(screen.getByRole('alert')).toContainElement(document.activeElement as HTMLElement));
    },
    'focus-stays': async () => {
        render(<button type="button">Save</button>);
        const save = screen.getByRole('button', { name: 'Save' });
        save.focus();

        // No focusTrap: a status message is announced without taking focus.
        render(<Snackbar onClose={() => {}} open text="Saved" />);

        expect(screen.getByRole('alert')).toHaveTextContent('Saved');
        // Give a trap the tick it would take to move focus, then check it never did.
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(save).toHaveFocus();
    },
    managed: async () => {
        render(<SnackbarManager />);

        act(() => sendSnackbar({ text: 'Managed message' }));
        expect(screen.getByRole('alert')).toHaveTextContent('Managed message');

        act(() => sendSnackbar('Just text'));
        expect(screen.getByRole('alert')).toHaveTextContent('Just text');

        act(() => clearSnackbar());
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        // A new message replaces the one showing and gets its own full timeout.
        jest.useFakeTimers();
        try {
            act(() => sendSnackbar({ text: 'First', timeout: 2000 }));
            act(() => jest.advanceTimersByTime(1500));
            act(() => sendSnackbar({ text: 'Second', timeout: 2000 }));
            act(() => jest.advanceTimersByTime(1500));
            expect(screen.getByRole('alert')).toHaveTextContent('Second');
            act(() => jest.advanceTimersByTime(500));
            expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        } finally {
            jest.useRealTimers();
        }
    },
    'axe-clean': hasNoBasicA11yIssues(<Snackbar onClose={() => {}} open text="Saved" />),
});
