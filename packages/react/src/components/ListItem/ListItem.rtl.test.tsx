import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { ListItem } from './ListItem';
import { presets as presetsFor } from './ListItemExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const presets = presetsFor(() => {});
const item = () => document.querySelector('[data-ptrn="list-item"]') as HTMLElement;

describe('ListItem (RTL)', () => {
    it('renders', () => {
        render(<ListItem {...presets[0].propState} />);

        expect(screen.getByText(presets[0].propState.label)).toBeInTheDocument();
    });

    it('truncates the label to one line, unless truncate is false', () => {
        const { rerender } = render(<ListItem label="Project report" />);
        expect(screen.getByText('Project report')).toHaveAttribute('data-truncated');
        expect(screen.getByText('Project report')).toHaveAttribute('data-text');

        rerender(<ListItem label="Project report" truncate={false} />);
        expect(screen.getByText('Project report')).not.toHaveAttribute('data-truncated');
        expect(screen.getByText('Project report')).toHaveAttribute('data-text');
        expect(screen.getByText('Project report').parentElement).toHaveAttribute('data-item-label');
    });
});

describeBehaviors(spec, {
    'renders-label': () => {
        render(<ListItem label="Project report" subText="Last modified: Jan 21, 2026" />);

        expect(item()).toHaveTextContent('Project report');
        expect(item().querySelector('[data-sub-text]')).toHaveTextContent('Last modified: Jan 21, 2026');
        expect(item()).not.toHaveAttribute('role');
        expect(item()).toHaveAttribute('tabindex', '-1');
    },
    'leading-trailing': () => {
        render(<ListItem label="File" leading={<i data-testid="lead" />} trailing={<b data-testid="trail" />} />);

        expect(item().querySelector('[data-leading]')).toContainElement(screen.getByTestId('lead'));
        expect(item().querySelector('[data-trailing]')).toContainElement(screen.getByTestId('trail'));
    },
    clickable: async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();
        render(<ListItem label="Open" onClick={onClick} />);

        const button = screen.getByRole('button', { name: 'Open' });
        expect(button).toHaveAttribute('tabindex', '0');
        await user.click(button);
        await user.keyboard('{Enter}');
        await user.keyboard(' ');
        expect(onClick).toHaveBeenCalledTimes(3);
    },
    'tab-index': () => {
        const { rerender } = render(<ListItem label="Open" onClick={() => {}} tabIndex={-1} />);
        expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('tabindex', '-1');

        // 0 is kept as given, not read as "no tabIndex".
        rerender(<ListItem label="Static" tabIndex={0} />);
        expect(screen.getByText('Static').closest('[data-ptrn="list-item"]')).toHaveAttribute('tabindex', '0');
    },
    link: () => {
        render(<ListItem href="/files/project-report" label="Project report" />);

        const link = screen.getByRole('link', { name: 'Project report' });
        expect(link.tagName).toBe('A');
        expect(link).toHaveAttribute('href', '/files/project-report');
    },
    'disabled-readonly': async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();
        const { rerender } = render(<ListItem disabled label="Open" onClick={onClick} />);
        expect(item()).toHaveAttribute('data-disabled');
        expect(item()).not.toHaveAttribute('data-action');
        await user.click(item());
        expect(onClick).not.toHaveBeenCalled();

        rerender(<ListItem label="Open" onClick={onClick} readOnly />);
        expect(item()).toHaveAttribute('data-readonly');
        await user.click(item());
        expect(onClick).not.toHaveBeenCalled();
    },
    'role-override': () => {
        render(<ListItem aria-selected={false} label="Option 1" onClick={() => {}} role="option" />);

        expect(screen.getByRole('option', { name: 'Option 1' })).toBe(item());
    },
    'empty-label': () => {
        const { container } = render(<ListItem label="" />);

        expect(container).toBeEmptyDOMElement();
    },
    'axe-clean': async () => {
        for (const preset of presets) await hasNoBasicA11yIssues(<ListItem {...preset.propState} />)();
    },
});
