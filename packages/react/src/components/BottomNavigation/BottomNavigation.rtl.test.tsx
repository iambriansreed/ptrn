import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { BottomNavigation, BottomNavigationProps } from './BottomNavigation';
import { presets } from './BottomNavigationExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const OPTIONS = [
    { value: 'home', label: 'Home', icon: 'home-outline', iconSelected: 'home-filled' },
    { value: 'saved', label: 'Saved', icon: 'saved-outline', iconSelected: 'saved-filled', disabled: true },
    { value: 'alerts', label: 'Alerts', icon: 'alerts-outline', iconSelected: 'alerts-filled' },
];

const Subject = (props: Partial<BottomNavigationProps>) => (
    <BottomNavigation label="Main navigation" onChange={() => {}} options={OPTIONS} value="home" {...props} />
);

const tab = (name: string) => screen.getByRole('tab', { name });
const active = () => document.querySelector('[role="tab"][data-active]');
const spacer = () => document.querySelector('[data-ptrn-owner="bottom-navigation"][data-spacer]');

describe('BottomNavigation (RTL)', () => {
    it('renders', () => {
        render(<BottomNavigation onChange={() => {}} {...presets[0].propState} />);

        expect(screen.getByText('Item 1')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'renders-destinations': () => {
        render(<Subject />);

        const bar = screen.getByRole('tablist', { name: 'Main navigation' });
        expect(bar).toHaveAttribute('data-ptrn', 'bottom-navigation');
        expect(screen.getAllByRole('tab')).toHaveLength(3);
        // Each tab used to point aria-controls at the tab list itself.
        screen.getAllByRole('tab').forEach((destination) => expect(destination).not.toHaveAttribute('aria-controls'));
    },
    selected: () => {
        render(<Subject value="alerts" />);

        expect(tab('Alerts')).toHaveAttribute('aria-selected', 'true');
        expect(tab('Alerts')).toHaveTextContent('alerts-filled');
        expect(tab('Home')).toHaveAttribute('aria-selected', 'false');
        expect(tab('Home')).toHaveTextContent('home-outline');
    },
    'click-selects': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.click(tab('Alerts'));
        expect(onChange).toHaveBeenCalledWith('alerts');
    },
    disabled: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        expect(tab('Saved')).toHaveAttribute('aria-disabled', 'true');
        await user.click(tab('Saved'));
        expect(onChange).not.toHaveBeenCalled();
    },
    'arrow-keys': async () => {
        const user = userEvent.setup();
        render(<Subject />);

        await user.tab();
        expect(tab('Home')).toHaveFocus();
        expect(tab('Alerts')).toHaveAttribute('tabindex', '-1');

        await user.keyboard('{ArrowRight}');
        expect(active()).toBe(tab('Alerts'));
        expect(tab('Alerts')).toHaveAttribute('tabindex', '0');

        await user.keyboard('{ArrowRight}');
        expect(active()).toBe(tab('Home'));

        await user.keyboard('{ArrowLeft}');
        expect(active()).toBe(tab('Alerts'));
    },
    'enter-space-select': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.tab();
        await user.keyboard('{ArrowRight}');
        await user.keyboard('{Enter}');
        expect(onChange).toHaveBeenLastCalledWith('alerts');

        await user.keyboard('{ArrowLeft}');
        await user.keyboard(' ');
        expect(onChange).toHaveBeenLastCalledWith('home');
    },
    // The options prop said so, but one option still rendered a bar of one tab.
    'needs-two': () => {
        render(<Subject mode="fixed" options={[OPTIONS[0]]} />);

        expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
        expect(spacer()).toBeNull();
    },
    fixed: () => {
        const { unmount } = render(<Subject mode="fixed" />);

        expect(screen.getByRole('tablist')).toHaveAttribute('data-mode', 'fixed');
        expect(spacer()).toHaveAttribute('aria-hidden', 'true');
        unmount();

        render(<Subject />);
        expect(screen.getByRole('tablist')).toHaveAttribute('data-mode', 'inline');
        expect(spacer()).toBeNull();
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<BottomNavigation onChange={() => {}} {...preset.propState} />)();
        }
        await hasNoBasicA11yIssues(<Subject mode="fixed" variant="elevated" />)();
    },
});
