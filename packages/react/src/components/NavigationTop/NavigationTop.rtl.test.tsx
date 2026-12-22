import { jest } from '@jest/globals';
import { cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NavigationTop, NavigationTopProps } from './NavigationTop';
import { presets } from './NavigationTopExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const items: NavigationTopProps['items'] = [
    {
        label: 'Services',
        items: [
            { label: 'Apply', href: '#apply' },
            { label: 'Status', href: '#status', current: true },
        ],
    },
    { label: 'Topics', items: [{ label: 'Housing', href: '#housing' }] },
    { label: 'About', href: '#about' },
];

const Subject = (props: Partial<NavigationTopProps>) => (
    <NavigationTop href="/home" id="top" items={items} title="Agency" {...props} />
);

const header = () => document.getElementById('top') as HTMLElement;

describeBehaviors(spec, {
    crowded: () => {
        // jsdom has no layout, so the widths are given: one row holds 1000px, and the bar needs more.
        const widths: Record<string, number> = { HEADER: 1000, A: 300, LI: 180, DIV: 360 };
        const rect = jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
            this: Element,
        ) {
            return { width: widths[this.tagName] ?? 0 } as DOMRect;
        });
        const style = jest
            .spyOn(window, 'getComputedStyle')
            .mockImplementation(() => ({ display: 'flex' }) as CSSStyleDeclaration);

        const { rerender } = render(
            <Subject onSearch={() => {}} secondaryItems={[{ label: 'Sign in', href: '#in' }]} />,
        );
        expect(header()).toHaveAttribute('data-crowded');

        widths.LI = 40;
        rerender(<Subject onSearch={() => {}} secondaryItems={[{ label: 'Sign in', href: '#in' }]} />);
        expect(header()).not.toHaveAttribute('data-crowded');

        rect.mockRestore();
        style.mockRestore();
    },
    renders: () => {
        render(<Subject />);

        expect(header()).toHaveAttribute('data-ptrn', 'navigation-top');
        expect(screen.getByRole('link', { name: 'Agency' })).toHaveAttribute('href', '/home');
        const nav = screen.getByRole('navigation', { name: 'Primary' });
        expect(nav).toContainElement(screen.getByRole('button', { name: 'Services' }));
        expect(nav).toContainElement(screen.getByRole('link', { name: 'About' }));
    },
    dropdown: async () => {
        const user = userEvent.setup();
        render(<Subject />);

        const services = screen.getByRole('button', { name: 'Services' });
        const topics = screen.getByRole('button', { name: 'Topics' });
        const panel = document.getElementById(services.getAttribute('aria-controls') as string);
        expect(services).toHaveAttribute('aria-expanded', 'false');
        expect(panel).not.toBeVisible();

        await user.click(services);
        expect(services).toHaveAttribute('aria-expanded', 'true');
        expect(panel).toBeVisible();

        await user.click(topics);
        expect(services).toHaveAttribute('aria-expanded', 'false');
        expect(topics).toHaveAttribute('aria-expanded', 'true');

        await user.click(topics);
        expect(topics).toHaveAttribute('aria-expanded', 'false');
    },
    escape: async () => {
        const user = userEvent.setup();
        render(<Subject />);

        const services = screen.getByRole('button', { name: 'Services' });
        await user.click(services);
        await user.tab();
        expect(screen.getByRole('link', { name: 'Apply' })).toHaveFocus();

        await user.keyboard('{Escape}');
        expect(services).toHaveAttribute('aria-expanded', 'false');
        expect(services).toHaveFocus();
    },
    'outside-click': async () => {
        const user = userEvent.setup();
        render(
            <>
                <Subject />
                <p>Outside</p>
            </>,
        );

        const services = screen.getByRole('button', { name: 'Services' });
        await user.click(services);
        fireEvent.pointerDown(screen.getByText('Outside'));
        expect(services).toHaveAttribute('aria-expanded', 'false');
    },
    current: async () => {
        const user = userEvent.setup();
        render(<Subject />);

        await user.click(screen.getByRole('button', { name: 'Services' }));
        expect(screen.getByRole('link', { name: 'Status' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
        expect(screen.getByRole('button', { name: 'Services' })).toHaveAttribute('data-current');
    },
    'menu-button': async () => {
        const user = userEvent.setup();
        render(<Subject menuLabel="Menu" />);

        const button = screen.getByRole('button', { name: 'Menu' });
        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(button).toHaveAttribute('aria-controls', 'top-menu');

        await user.click(button);
        expect(button).toHaveAttribute('aria-expanded', 'true');
        expect(header()).toHaveAttribute('data-menu-open');

        await user.keyboard('{Escape}');
        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(button).toHaveFocus();
    },
    search: async () => {
        const user = userEvent.setup();
        const onSearch = jest.fn();
        const { rerender } = render(<Subject onSearch={onSearch} />);

        expect(screen.getByRole('search', { name: 'Search' })).toBeInTheDocument();
        await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'forms');
        await user.click(screen.getByRole('button', { name: 'Search' }));
        expect(onSearch).toHaveBeenCalledWith('forms');
        expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('');

        rerender(<Subject />);
        expect(screen.queryByRole('search')).not.toBeInTheDocument();
    },
    secondary: () => {
        render(<Subject secondaryItems={[{ label: 'Sign in', href: '#sign-in' }]} />);

        const link = screen.getByRole('link', { name: 'Sign in' });
        expect(screen.getByRole('navigation', { name: 'Primary' })).not.toContainElement(link);
    },
    variant: () => {
        const { rerender } = render(<Subject />);
        expect(header()).toHaveAttribute('data-variant', 'basic');
        expect(header()).not.toHaveAttribute('data-megamenu');

        rerender(<Subject megamenu variant="extended" />);
        expect(header()).toHaveAttribute('data-variant', 'extended');
        expect(header()).toHaveAttribute('data-megamenu');
    },
    'axe-clean': async () => {
        // One header per page: unmount each preset before the next, or axe sees two banner landmarks.
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<NavigationTop {...preset.propState} />)();
            cleanup();
        }
    },
});
