/* eslint-disable react/no-multi-comp */
import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Dialog, DialogProps } from './Dialog';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { withLayout } from '-/rtl/layout';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen, waitFor } from '-/rtl/util';

const Content = () => (
    <>
        <h1 id="title">Dialog title</h1>
        <p>This is the content of the dialog.</p>
        <button type="button">Close</button>
    </>
);

/** A button that opens the dialog, so focus has somewhere to come from and return to. */
function Opener(props: Partial<DialogProps>) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button onClick={() => setOpen(true)} type="button">
                Open
            </button>
            <Dialog aria-labelledby="title" onClose={() => setOpen(false)} open={open} {...props}>
                <Content />
            </Dialog>
        </>
    );
}

/**
 * An opener whose action, Archive in the dialog, disables it, as deleting or archiving the row a button belongs to
 * does. The Next button is where focus should go instead. `target` picks how returnFocus names it.
 */
function DisablingOpener({ target, ...props }: Partial<DialogProps> & { target?: 'element' | 'function' | 'nothing' }) {
    const [open, setOpen] = useState(false);
    const [archived, setArchived] = useState(false);
    const [next, setNext] = useState<HTMLButtonElement | null>(null);
    const returnFocus = { element: next, function: () => next, nothing: () => null }[target ?? 'nothing'];
    return (
        <>
            <button disabled={archived} onClick={() => setOpen(true)} type="button">
                Open
            </button>
            <button ref={setNext} type="button">
                Next
            </button>
            <Dialog
                aria-labelledby="title"
                onClose={() => setOpen(false)}
                open={open}
                returnFocus={target ? returnFocus : undefined}
                {...props}
            >
                <h1 id="title">Archive the report?</h1>
                <button
                    onClick={() => {
                        setArchived(true);
                        setOpen(false);
                    }}
                    type="button"
                >
                    Archive
                </button>
            </Dialog>
        </>
    );
}

const scrim = () => document.querySelector('[data-ptrn="scrim"]') as HTMLElement;

describe('Dialog (RTL)', () => {
    it('renders', () => {
        render(
            <Dialog aria-labelledby="title" disableFocusTrap onClose={() => {}} open>
                <Content />
            </Dialog>,
        );

        expect(screen.getByText('Dialog title')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'closed-by-default': () => {
        render(
            <Dialog aria-labelledby="title" onClose={() => {}}>
                <Content />
            </Dialog>,
        );

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(scrim()).toBeNull();
    },
    opens: () => {
        render(
            <Dialog aria-labelledby="title" onClose={() => {}} open>
                <Content />
            </Dialog>,
        );

        const dialog = screen.getByRole('dialog');
        expect(dialog).toContainElement(screen.getByText('This is the content of the dialog.'));
        expect(dialog.closest('[data-ptrn="dialog"]')?.parentElement).toBe(document.body);
    },
    'escape-closes': async () => {
        const user = userEvent.setup();
        const onClose = jest.fn();
        render(
            <Dialog aria-labelledby="title" onClose={onClose} open>
                <Content />
            </Dialog>,
        );

        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalledTimes(1);
    },
    'scrim-closes': async () => {
        const user = userEvent.setup();
        const onClose = jest.fn();
        render(
            <Dialog aria-labelledby="title" onClose={onClose} open>
                <Content />
            </Dialog>,
        );

        await user.click(scrim());
        expect(onClose).toHaveBeenCalledTimes(1);
    },
    'hide-scrim': () => {
        render(
            <Dialog aria-labelledby="title" onClose={() => {}} open showScrim={false}>
                <Content />
            </Dialog>,
        );

        expect(scrim()).toHaveAttribute('data-hidden');
        expect(scrim()).toHaveAttribute('aria-hidden', 'true');
    },
    labelled: () => {
        render(
            <Dialog
                aria-describedby="desc"
                aria-description="A description"
                aria-labelledby="title"
                onClose={() => {}}
                open
            >
                <Content />
                <p id="desc">Described</p>
            </Dialog>,
        );

        const dialog = screen.getByRole('dialog', { name: 'Dialog title' });
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        expect(dialog).toHaveAttribute('aria-describedby', 'desc');
        expect(dialog).toHaveAttribute('aria-description', 'A description');
        expect(dialog.parentElement?.closest('[data-ptrn="dialog"]')).toHaveAttribute('role', 'presentation');
    },
    placement: () => {
        const { rerender } = render(
            <Dialog aria-labelledby="title" onClose={() => {}} open>
                <Content />
            </Dialog>,
        );
        expect(document.querySelector('[data-ptrn="dialog"]')).toHaveAttribute('data-placement', 'center');

        rerender(
            <Dialog aria-labelledby="title" onClose={() => {}} open placement="right">
                <Content />
            </Dialog>,
        );
        expect(document.querySelector('[data-ptrn="dialog"]')).toHaveAttribute('data-placement', 'right');
    },
    'focus-moves-in': async () => {
        const user = userEvent.setup();
        render(<Opener />);

        const opener = screen.getByRole('button', { name: 'Open' });
        await user.click(opener);
        // jsdom has no layout, so the trap falls back to the dialog box itself; in a browser the first control gets it.
        await waitFor(() => expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement));

        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(opener).toHaveFocus();
    },
    'return-focus': async () => {
        const user = userEvent.setup();
        const button = (name: string) => screen.getByRole('button', { name });
        const archive = async () => {
            await user.click(button('Open'));
            await user.click(await screen.findByRole('button', { name: 'Archive' }));
            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        };

        // Without returnFocus, focus returns to the opener.
        let view = render(<Opener />);
        await user.click(button('Open'));
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        await waitFor(() => expect(button('Open')).toHaveFocus());
        view.unmount();

        // The opener the action disabled cannot take focus back, so it fell to the page.
        for (const target of ['element', 'function'] as const) {
            view = render(<DisablingOpener target={target} />);
            await archive();
            await waitFor(() => expect(button('Next')).toHaveFocus());
            view.unmount();
        }

        // Without a trap the dialog returns focus itself.
        view = render(<DisablingOpener disableFocusTrap target="element" />);
        await archive();
        await waitFor(() => expect(button('Next')).toHaveFocus());
        view.unmount();

        // A returnFocus that gives nothing falls back to the opener.
        render(<Opener returnFocus={() => null} />);
        await user.click(button('Open'));
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        await waitFor(() => expect(button('Open')).toHaveFocus());
    },
    'skips-close-button': async () => {
        const restore = withLayout();
        try {
            const { unmount } = render(
                <Dialog aria-labelledby="title" onClose={() => {}} open>
                    <h1 id="title">Dialog title</h1>
                    <button data-dialog-close type="button">
                        Close
                    </button>
                    <button type="button">Cancel</button>
                </Dialog>,
            );
            await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus());
            unmount();

            render(
                <Dialog aria-labelledby="title" onClose={() => {}} open>
                    <h1 id="title">Dialog title</h1>
                    <button data-dialog-close type="button">
                        Close
                    </button>
                </Dialog>,
            );
            await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
        } finally {
            restore();
        }
    },
    'scroll-lock': async () => {
        const user = userEvent.setup();
        render(<Opener />);

        expect(document.documentElement.style.overflow).toBe('');
        await user.click(screen.getByRole('button', { name: 'Open' }));
        expect(document.documentElement.style.overflow).toBe('hidden');

        await user.keyboard('{Escape}');
        await waitFor(() => expect(document.documentElement.style.overflow).toBe(''));
    },
    'axe-clean': hasNoBasicA11yIssues(
        <Dialog aria-labelledby="title" disableFocusTrap onClose={() => {}} open>
            <Content />
        </Dialog>,
    ),
});
