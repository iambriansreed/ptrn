import { jest } from '@jest/globals';
import { SvgCancel } from '@ptrn/icons/Cancel';
import { SvgCheckCircle } from '@ptrn/icons/CheckCircle';
import { List, ListProps } from './List';
import { presets } from './ListExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const ITEMS = [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }];
const list = () => document.querySelector('[data-ptrn="list"]') as HTMLElement;
// Presets name icons for the docs; the docs turn them into elements. Here they are dropped.
const withoutIconNames = (state: Record<string, unknown>) => ({
    ...state,
    icon: undefined,
    items: (state.items as Record<string, unknown>[]).map((item) => ({ ...item, icon: undefined })),
});

describeBehaviors(spec, {
    'renders-items': () => {
        render(<List items={ITEMS} />);
        expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['One', 'Two', 'Three']);
    },
    ordered: () => {
        const { rerender } = render(<List items={ITEMS} />);
        expect(list().tagName).toBe('UL');
        rerender(<List items={ITEMS} ordered />);
        expect(list().tagName).toBe('OL');
    },
    variant: () => {
        const { rerender } = render(<List items={ITEMS} />);
        expect(list()).toHaveAttribute('data-variant', 'default');
        expect(list()).toHaveAttribute('data-size', 'medium');
        rerender(<List items={ITEMS} size="large" variant="unstyled" />);
        expect(list()).toHaveAttribute('data-variant', 'unstyled');
        expect(list()).toHaveAttribute('data-size', 'large');
    },
    icons: () => {
        const { rerender } = render(<List items={ITEMS} />);
        expect(list()).not.toHaveAttribute('data-icons');
        expect(list().querySelector('[data-list-icon]')).toBeNull();

        rerender(
            <List
                icon={<SvgCheckCircle data-testid="check" />}
                iconColor="success"
                items={[...ITEMS, { label: 'Four', icon: <SvgCancel data-testid="cross" />, iconColor: 'error' }]}
            />,
        );
        expect(list()).toHaveAttribute('data-icons');
        expect(screen.getAllByTestId('check')).toHaveLength(3);
        expect(screen.getAllByTestId('cross')).toHaveLength(1);
        const colors = screen.getAllByRole('listitem').map((li) => li.getAttribute('data-color'));
        expect(colors).toEqual(['success', 'success', 'success', 'error']);
    },
    'icon-label': () => {
        render(<List items={[{ label: 'Use plain language', icon: <SvgCheckCircle />, iconLabel: 'Do' }]} />);
        expect(screen.getByRole('listitem')).toHaveTextContent('Do: Use plain language');
        expect(list().querySelector('[data-list-icon]')).toHaveAttribute('aria-hidden', 'true');
    },
    description: () => {
        render(<List items={[{ label: 'Getting there', description: 'Free parking behind the building.' }]} />);
        expect(screen.getByText('Getting there')).toHaveAttribute('data-title');
        expect(screen.getByText('Free parking behind the building.')).toBeInTheDocument();
    },
    'passes-attributes': () => {
        const innerRef = jest.fn();
        render(<List aria-label="Documents" data-testid="list" innerRef={innerRef} items={ITEMS} />);
        expect(screen.getByRole('list', { name: 'Documents' })).toBe(list());
        expect(list()).toHaveAttribute('data-testid', 'list');
        expect(innerRef).toHaveBeenCalledWith(list());
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(
                <List
                    {...(withoutIconNames(
                        preset.propState as unknown as Record<string, unknown>,
                    ) as unknown as ListProps)}
                />,
            )();
        }
        await hasNoBasicA11yIssues(<List icon={<SvgCheckCircle />} items={ITEMS} />)();
    },
});
