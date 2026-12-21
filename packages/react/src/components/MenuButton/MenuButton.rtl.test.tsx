import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { presets } from './MenuButtonExample';
import { spec } from './spec';
import { MenuButton, MenuButtonProps } from '.';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { fireEvent, render, screen, waitFor } from '-/rtl/util';

type User = ReturnType<typeof userEvent.setup>;

const Subject = (props: Partial<MenuButtonProps>) => (
    <MenuButton
        items={[
            { label: 'Edit', onClick: () => {} },
            { label: 'Archive', disabled: true },
            { label: 'Delete', onClick: () => {} },
        ]}
        label="Actions"
        {...props}
    />
);

const trigger = () => screen.getByRole('button', { name: 'Actions' });
const item = (name: string) => screen.getByRole('menuitem', { name });

// The menu is positioned a tick after it opens and refuses pointer events until then.
const openMenu = async (user: User) => {
    await user.click(trigger());
    const menu = await screen.findByRole('menu');
    await waitFor(() => expect(menu).toHaveStyle({ pointerEvents: 'auto' }));
    return menu;
};

describeBehaviors(spec, {
    'closed-by-default': () => {
        render(<Subject />);

        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        expect(trigger()).toHaveAttribute('aria-haspopup', 'menu');
        expect(trigger()).toHaveAttribute('aria-expanded', 'false');
        expect(trigger()).not.toHaveAttribute('aria-controls');
    },
    'opens-on-click': async () => {
        const user = userEvent.setup();
        render(<Subject />);

        const menu = await openMenu(user);
        expect(trigger()).toHaveAttribute('aria-expanded', 'true');
        expect(trigger()).toHaveAttribute('aria-controls', menu.id);
        expect(screen.getAllByRole('menuitem').map((el) => el.textContent)).toEqual(['Edit', 'Archive', 'Delete']);
        await waitFor(() => expect(item('Edit')).toHaveFocus());
    },
    'choose-item': async () => {
        const user = userEvent.setup();
        const onDelete = jest.fn();
        render(
            <Subject
                items={[
                    { label: 'Edit', onClick: () => {} },
                    { label: 'Delete', onClick: onDelete },
                ]}
            />,
        );

        await openMenu(user);
        await user.click(item('Delete'));
        expect(onDelete).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        expect(trigger()).toHaveFocus();
    },
    'link-item': async () => {
        const user = userEvent.setup();
        render(<Subject items={[{ label: 'Help center', href: '#/help' }]} />);

        await openMenu(user);
        expect(item('Help center').tagName).toBe('A');
        expect(item('Help center')).toHaveAttribute('href', '#/help');
    },
    'disabled-item': async () => {
        const user = userEvent.setup();
        const onArchive = jest.fn();
        render(
            <Subject
                items={[
                    { label: 'Edit', onClick: () => {} },
                    { label: 'Archive', disabled: true, onClick: onArchive },
                    { label: 'Delete', onClick: () => {} },
                ]}
            />,
        );

        await openMenu(user);
        expect(item('Archive')).toHaveAttribute('aria-disabled', 'true');

        await waitFor(() => expect(item('Edit')).toHaveFocus());
        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(item('Delete')).toHaveFocus());

        fireEvent.click(item('Archive'));
        expect(onArchive).not.toHaveBeenCalled();
        expect(screen.getByRole('menu')).toBeInTheDocument();
    },
    keyboard: async () => {
        const user = userEvent.setup();
        const onEdit = jest.fn();
        render(
            <Subject
                items={[
                    { label: 'Edit', onClick: onEdit },
                    { label: 'Share', onClick: () => {} },
                    { label: 'Delete', onClick: () => {} },
                ]}
            />,
        );

        trigger().focus();
        await user.keyboard('{ArrowUp}');
        await waitFor(() => expect(item('Delete')).toHaveFocus());
        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(item('Edit')).toHaveFocus());
        await user.keyboard('{End}');
        await waitFor(() => expect(item('Delete')).toHaveFocus());
        await user.keyboard('{Home}');
        await waitFor(() => expect(item('Edit')).toHaveFocus());
        await user.keyboard('{ArrowUp}');
        await waitFor(() => expect(item('Delete')).toHaveFocus());
        await user.keyboard('{Escape}');

        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(item('Edit')).toHaveFocus());
        await user.keyboard('{Enter}');
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        expect(trigger()).toHaveFocus();
    },
    'escape-closes': async () => {
        const user = userEvent.setup();
        const onParentKeyDown = jest.fn();
        render(
            // A Dialog listens for Escape above the menu; this stands in for it.
            <div onKeyDown={onParentKeyDown} role="presentation">
                <Subject />
            </div>,
        );

        await openMenu(user);
        await waitFor(() => expect(item('Edit')).toHaveFocus());
        await user.keyboard('{Escape}');

        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        expect(trigger()).toHaveFocus();
        expect(onParentKeyDown).not.toHaveBeenCalled();
    },
    'outside-click-closes': async () => {
        const user = userEvent.setup();
        render(
            <>
                <Subject />
                <button type="button">Elsewhere</button>
            </>,
        );

        await openMenu(user);
        await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
        await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    },
    disabled: async () => {
        const user = userEvent.setup();
        render(<Subject disabled />);

        await user.click(trigger());
        fireEvent.keyDown(trigger(), { code: 'ArrowDown', key: 'ArrowDown' });
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        expect(trigger()).toBeDisabled();
    },
    labelled: async () => {
        const user = userEvent.setup();
        const { unmount } = render(<Subject />);

        expect(trigger().querySelector('[data-menu-button-arrow]')).toBeInTheDocument();
        await openMenu(user);
        expect(screen.getByRole('menu', { name: 'Actions' })).toBeInTheDocument();
        unmount();

        render(<MenuButton {...presets[0].propState} menuLabel="Row actions" />);
        const iconOnly = screen.getByRole('button', { name: 'Actions for Maya Patel' });
        expect(iconOnly.querySelector('[data-menu-button-arrow]')).not.toBeInTheDocument();
        await user.click(iconOnly);
        expect(await screen.findByRole('menu', { name: 'Row actions' })).toBeInTheDocument();
    },
    'axe-clean': async () => {
        for (const preset of presets) await hasNoBasicA11yIssues(<MenuButton {...preset.propState} />)();

        const user = userEvent.setup();
        const { container } = render(<Subject />);
        await openMenu(user);
        expect(await axe(container)).toHaveNoViolations();
    },
});
