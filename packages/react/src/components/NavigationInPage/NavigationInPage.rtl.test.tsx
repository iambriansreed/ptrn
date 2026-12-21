import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { NavigationInPage } from './NavigationInPage';
import { presets } from './NavigationInPageExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { act, cleanup, render, screen } from '-/rtl/util';

function Page(props: Parameters<typeof NavigationInPage>[0]) {
    return (
        <>
            <main>
                <h1>Apply for a passport</h1>
                <h2>Before you apply</h2>
                <p>Text</p>
                <h2 id="in-person">Apply in person</h2>
                <h3>Gather your documents</h3>
                <h3>Pay the fees</h3>
                <h2>Track your application</h2>
            </main>
            <NavigationInPage {...props} />
        </>
    );
}

/** Puts each heading `top` pixels from the top of the viewport, in order. */
function placeHeadings(tops: number[]) {
    document.querySelectorAll('main h2, main h3').forEach((heading, index) => {
        heading.getBoundingClientRect = () => ({ top: tops[index] }) as DOMRect;
    });
}

const scroll = async () => {
    await act(async () => {
        document.dispatchEvent(new Event('scroll'));
        await new Promise((resolve) => requestAnimationFrame(resolve));
    });
};

describeBehaviors(spec, {
    landmark: async () => {
        render(<Page />);

        const nav = await screen.findByRole('navigation', { name: 'On this page' });
        expect(nav).toHaveAttribute('data-ptrn', 'navigation-in-page');
        expect(screen.getByRole('heading', { name: 'On this page', level: 2 })).toBeInTheDocument();
    },
    'heading-level': async () => {
        const { unmount } = render(<Page headingLevel={3} />);
        expect(await screen.findByRole('heading', { name: 'On this page', level: 3 })).toBeInTheDocument();
        unmount();

        // The older tag-name prop still works.
        render(<Page titleLevel="h4" />);
        expect(await screen.findByRole('heading', { name: 'On this page', level: 4 })).toBeInTheDocument();
    },
    'reads-headings': async () => {
        render(<Page />);

        await screen.findByRole('navigation');
        const links = screen.getAllByRole('link');
        expect(links.map((link) => link.textContent)).toEqual([
            'Before you apply',
            'Apply in person',
            'Gather your documents',
            'Pay the fees',
            'Track your application',
        ]);
        expect(links[0]).toHaveAttribute('href', '#before-you-apply');
        expect(links[1]).toHaveAttribute('href', '#in-person');
        expect(screen.getByRole('heading', { name: 'Before you apply' })).toHaveAttribute('id', 'before-you-apply');
        expect(screen.queryByRole('link', { name: 'On this page' })).not.toBeInTheDocument();
    },
    'nests-subsections': async () => {
        render(<Page />);

        const parent = (await screen.findByRole('link', { name: 'Apply in person' })).closest('li')!;
        const nested = screen.getByRole('link', { name: 'Pay the fees' });
        expect(parent.querySelector('ul')).toContainElement(nested);
    },
    empty: () => {
        const { container } = render(<NavigationInPage contentSelector="#missing" />);

        expect(container).toBeEmptyDOMElement();
    },
    'tracks-scroll': async () => {
        render(<Page scrollOffset={50} />);
        await screen.findByRole('navigation');

        placeHeadings([-400, 40, 300, 600, 900]);
        await scroll();
        expect(screen.getByRole('link', { name: 'Apply in person' })).toHaveAttribute('aria-current', 'location');
        expect(screen.getByRole('link', { name: 'Before you apply' })).not.toHaveAttribute('aria-current');

        placeHeadings([-900, -500, -200, 20, 400]);
        await scroll();
        expect(screen.getByRole('link', { name: 'Pay the fees' })).toHaveAttribute('aria-current', 'location');
    },
    'click-scrolls': async () => {
        const user = userEvent.setup();
        const scrollIntoView = jest.fn();
        Element.prototype.scrollIntoView = scrollIntoView;
        render(<Page />);

        await user.click(await screen.findByRole('link', { name: 'Pay the fees' }));

        expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));
        expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('heading', { name: 'Pay the fees' }));
        expect(screen.getByRole('link', { name: 'Pay the fees' })).toHaveAttribute('aria-current', 'location');
        expect(window.location.hash).toBe('#pay-the-fees');
        expect(screen.getByRole('link', { name: 'Pay the fees' })).toHaveFocus();
    },
    'keeps-route': async () => {
        const user = userEvent.setup();
        Element.prototype.scrollIntoView = jest.fn();
        // In a hash-routed app, writing the section's id replaced the route, so a reload opened the wrong page.
        window.history.replaceState(null, '', '#/help');
        const { unmount } = render(<Page />);
        await user.click(await screen.findByRole('link', { name: 'Pay the fees' }));
        expect(window.location.hash).toBe('#/help');
        unmount();

        window.history.replaceState(null, '', '#start');
        render(<Page updateHash={false} />);
        await user.click(await screen.findByRole('link', { name: 'Pay the fees' }));
        expect(window.location.hash).toBe('#start');
        window.history.replaceState(null, '', ' ');
    },
    'keyboard-focus': async () => {
        const user = userEvent.setup();
        Element.prototype.scrollIntoView = jest.fn();
        render(<Page />);

        (await screen.findByRole('link', { name: 'Track your application' })).focus();
        await user.keyboard('{Enter}');

        const heading = screen.getByRole('heading', { name: 'Track your application' });
        expect(heading).toHaveFocus();
        expect(heading).toHaveAttribute('tabindex', '-1');
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<Page {...preset.propState} />)();
            cleanup();
        }
    },
});
