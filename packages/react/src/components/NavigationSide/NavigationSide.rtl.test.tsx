import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { NavigationSide, NavigationSideItem } from './NavigationSide';
import { presets } from './NavigationSideExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const twoLevels = presets[0].propState.items;
const threeLevels = presets[2].propState.items;

describeBehaviors(spec, {
    landmark: () => {
        const { rerender } = render(<NavigationSide items={twoLevels} />);

        expect(screen.getByRole('navigation', { name: 'Side navigation' })).toHaveAttribute(
            'data-ptrn',
            'navigation-side',
        );

        rerender(<NavigationSide aria-label="Disability benefits pages" items={twoLevels} />);
        expect(screen.getByRole('navigation', { name: 'Disability benefits pages' })).toBeInTheDocument();
    },
    empty: () => {
        const { container } = render(<NavigationSide items={[]} />);

        expect(container).toBeEmptyDOMElement();
    },
    'current-page': () => {
        render(<NavigationSide items={threeLevels} />);

        const current = screen.getAllByRole('link').filter((link) => link.hasAttribute('aria-current'));
        expect(current).toHaveLength(1);
        expect(current[0]).toHaveAccessibleName('Apply by phone');
        expect(current[0]).toHaveAttribute('aria-current', 'page');
    },
    'open-branch': () => {
        const { rerender } = render(<NavigationSide items={twoLevels} />);

        expect(screen.getByRole('link', { name: 'Eligibility' })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'When to start' })).not.toBeInTheDocument();

        rerender(<NavigationSide expandAll items={twoLevels} />);
        expect(screen.getByRole('link', { name: 'When to start' })).toBeInTheDocument();
    },
    'max-depth': () => {
        render(
            <NavigationSide
                expandAll
                items={[
                    {
                        label: 'One',
                        href: '#1',
                        items: [
                            {
                                label: 'Two',
                                href: '#2',
                                items: [{ label: 'Three', href: '#3', items: [{ label: 'Four', href: '#4' }] }],
                            },
                        ],
                    },
                ]}
            />,
        );

        expect(screen.getByRole('link', { name: 'Three' })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Four' })).not.toBeInTheDocument();
    },
    'on-navigate': async () => {
        const user = userEvent.setup();
        const onNavigate = jest.fn((_item: NavigationSideItem, event: { preventDefault: () => void }) =>
            event.preventDefault(),
        );
        render(<NavigationSide items={twoLevels} onNavigate={onNavigate} />);

        await user.click(screen.getByRole('link', { name: 'How to apply' }));

        expect(onNavigate).toHaveBeenCalledWith(
            expect.objectContaining({ label: 'How to apply', href: '#apply' }),
            expect.anything(),
        );
        expect((onNavigate.mock.calls[0][1] as unknown as Event).defaultPrevented).toBe(true);
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<NavigationSide {...preset.propState} />)();
        }
    },
});
