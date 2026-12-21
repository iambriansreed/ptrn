import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { format } from 'date-fns';
import { Calendar, CalendarProps } from './Calendar';
import { presets } from './CalendarExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { fireEvent, render, screen, waitFor } from '-/rtl/util';

// Monday 10 June 2024. The grid covers that month in six weeks, from Sunday 26 May to Saturday 6 July.
const JUNE_10 = new Date(2024, 5, 10);

const Subject = (props: Partial<CalendarProps>) => <Calendar onChange={() => {}} value={JUNE_10} {...props} />;

const title = () => document.querySelector('[data-title]') as HTMLElement;
const button = (name: string) => screen.getByRole('button', { name });
// A day is a cell named with its full date.
const day = (label: string) => screen.getByLabelText(label);
const days = () => Array.from(document.querySelectorAll('tbody td'));
const selected = () => Array.from(document.querySelectorAll('[data-selected], [aria-selected]'));
// The selected day carries both marks; the active day is the one in the Tab order.
const expectSelected = (label: string) => {
    expect(day(label)).toHaveAttribute('data-selected');
    expect(day(label)).toHaveAttribute('aria-selected', 'true');
    expect(selected()).toEqual([day(label)]);
};
// Focus follows the active day a tick after it moves.
const expectActive = (label: string) =>
    waitFor(() => {
        expect(day(label)).toHaveAttribute('tabindex', '0');
        expect(day(label)).toHaveFocus();
    });
// Long enough for the focus the component schedules on mount, when it schedules one.
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Calendar (RTL)', () => {
    presets.forEach((preset) => {
        it(
            `has no basic a11y issues - ${preset.label}`,
            hasNoBasicA11yIssues(<Calendar {...preset.propState} onChange={() => {}} />),
        );
    });

    it('renders', () => {
        const { getByText } = render(<Calendar {...presets[0].propState} onChange={() => {}} />);

        expect(getByText(format(presets[0].propState.value!, 'MMMM yyyy'))).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    labelled: () => {
        render(<Subject label="Pick-up date" />);
        expect(screen.getByRole('grid', { name: 'Pick-up date June 2024' })).toBeInTheDocument();
    },
    'renders-month': () => {
        render(<Subject />);

        expect(title()).toHaveTextContent('June 2024');
        expect(screen.getByRole('grid', { name: 'June 2024' })).toBeInTheDocument();

        const headers = screen.getAllByRole('columnheader');
        expect(headers.map((header) => header.textContent)).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
        expect(headers[0]).toHaveAttribute('abbr', 'Sunday');
        expect(headers[6]).toHaveAttribute('abbr', 'Saturday');

        // One header row and six weeks.
        expect(screen.getAllByRole('row')).toHaveLength(7);
        expect(days()).toHaveLength(42);
        expect(days()[0]).toHaveAttribute('aria-label', '26 May 2024');
        expect(days()[41]).toHaveAttribute('aria-label', '6 July 2024');
        expect(day('1 June 2024')).toBeInTheDocument();
        expect(day('30 June 2024')).toBeInTheDocument();
    },
    'highlights-value': () => {
        const withValue = render(<Subject />);
        expectSelected('10 June 2024');
        expect(day('10 June 2024')).toHaveAttribute('role', 'gridcell');
        expect(day('10 June 2024')).toHaveAttribute('tabindex', '0');
        expect(day('11 June 2024')).toHaveAttribute('tabindex', '-1');
        expect(document.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

        // The value seeds the active day on mount, so each case needs its own mount.
        withValue.unmount();
        const today = new Date();
        const withoutValue = render(<Subject value={undefined} />);
        expect(title()).toHaveTextContent(format(today, 'MMMM yyyy'));
        // Today is where the keys start, not a choice: nothing is selected.
        expect(day(format(today, 'd MMMM yyyy'))).toHaveAttribute('tabindex', '0');
        expect(selected()).toEqual([]);

        withoutValue.unmount();
        render(<Subject value={new Date(NaN)} />);
        expect(day(format(today, 'd MMMM yyyy'))).toHaveAttribute('tabindex', '0');
        expect(selected()).toEqual([]);
    },
    'choose-day': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.click(day('15 June 2024'));
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith(new Date(2024, 5, 15));

        await user.click(day('26 May 2024'));
        expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 4, 26));
    },
    'month-year-buttons': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.click(button('Next month'));
        expect(title()).toHaveTextContent('July 2024');
        expect(screen.getByRole('grid', { name: 'July 2024' })).toBeInTheDocument();
        expect(day('10 July 2024')).toHaveAttribute('tabindex', '0');

        await user.click(button('Previous month'));
        await user.click(button('Previous month'));
        expect(title()).toHaveTextContent('May 2024');

        await user.click(button('Next year'));
        expect(title()).toHaveTextContent('May 2025');

        await user.click(button('Previous year'));
        expect(title()).toHaveTextContent('May 2024');
        expect(day('10 May 2024')).toHaveAttribute('tabindex', '0');
        expect(onChange).not.toHaveBeenCalled();
    },
    'arrow-keys': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        day('10 June 2024').focus();
        await user.keyboard('{ArrowRight}');
        await expectActive('11 June 2024');
        expect(day('10 June 2024')).toHaveAttribute('tabindex', '-1');

        await user.keyboard('{ArrowDown}');
        await expectActive('18 June 2024');
        await user.keyboard('{ArrowLeft}');
        await expectActive('17 June 2024');
        await user.keyboard('{ArrowUp}');
        await expectActive('10 June 2024');

        // Two weeks up crosses into May, and the grid follows.
        await user.keyboard('{ArrowUp}');
        await expectActive('3 June 2024');
        await user.keyboard('{ArrowUp}');
        await expectActive('27 May 2024');
        expect(title()).toHaveTextContent('May 2024');
        expect(screen.getByRole('grid', { name: 'May 2024' })).toBeInTheDocument();
        expect(onChange).not.toHaveBeenCalled();
    },
    'home-end-page-keys': async () => {
        const user = userEvent.setup();
        render(<Subject value={new Date(2024, 5, 12)} />);

        day('12 June 2024').focus();
        await user.keyboard('{Home}');
        await expectActive('9 June 2024');
        await user.keyboard('{End}');
        await expectActive('15 June 2024');

        await user.keyboard('{PageDown}');
        await expectActive('15 July 2024');
        expect(title()).toHaveTextContent('July 2024');
        await user.keyboard('{PageUp}');
        await expectActive('15 June 2024');
        expect(title()).toHaveTextContent('June 2024');
    },
    'keyboard-choose': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        day('10 June 2024').focus();
        await user.keyboard('{Enter}');
        expect(onChange).toHaveBeenCalledWith(new Date(2024, 5, 10));

        await user.keyboard('{ArrowRight}');
        await expectActive('11 June 2024');
        await user.keyboard(' ');
        expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 5, 11));
        expect(onChange).toHaveBeenCalledTimes(2);

        // The keypad's Enter is code NumpadEnter, and some on-screen keyboards send no code; the key is what counts.
        fireEvent.keyDown(day('11 June 2024'), { key: 'Enter', code: 'NumpadEnter' });
        fireEvent.keyDown(day('11 June 2024'), { key: 'Enter', code: '' });
        expect(onChange).toHaveBeenCalledTimes(4);
    },
    'focus-trap': async () => {
        const user = userEvent.setup();
        const trapped = render(<Subject focusTrap />);

        await expectActive('10 June 2024');
        await user.tab();
        expect(button('Previous year')).toHaveFocus();
        await user.tab({ shift: true });
        await expectActive('10 June 2024');

        trapped.unmount();
        render(
            <>
                <Subject />
                <button type="button">After</button>
            </>,
        );
        await tick();
        expect(document.body).toHaveFocus();
        day('10 June 2024').focus();
        await user.tab();
        expect(button('After')).toHaveFocus();
        await user.tab({ shift: true });
        expect(day('10 June 2024')).toHaveFocus();
        await user.tab({ shift: true });
        expect(button('Next year')).toHaveFocus();
    },
    ids: () => {
        render(<Subject id="cal" />);

        expect(document.getElementById('cal')).toHaveAttribute('data-ptrn', 'calendar');
        expect(title()).toHaveAttribute('id', 'cal-title');
        expect(screen.getByRole('grid')).toHaveAttribute('aria-labelledby', 'cal-title');
        expect(day('10 June 2024')).toHaveAttribute('id', 'cal-option-06-10-2024');
        expect(day('26 May 2024')).toHaveAttribute('id', 'cal-option-05-26-2024');
    },
    'active-is-not-selected': async () => {
        const user = userEvent.setup();
        render(<Subject />);

        day('10 June 2024').focus();
        await user.keyboard('{ArrowRight}');
        await expectActive('11 June 2024');
        expectSelected('10 June 2024');
        expect(day('11 June 2024')).not.toHaveAttribute('data-selected');

        await user.keyboard('{End}');
        await expectActive('15 June 2024');
        expectSelected('10 June 2024');

        // In a month without the value nothing is selected, and coming back finds the value still selected.
        await user.click(button('Next month'));
        expect(title()).toHaveTextContent('July 2024');
        expect(selected()).toEqual([]);
        await user.click(button('Previous month'));
        expect(title()).toHaveTextContent('June 2024');
        expect(day('15 June 2024')).toHaveAttribute('tabindex', '0');
        expectSelected('10 June 2024');
    },
    'value-change': async () => {
        const user = userEvent.setup();
        const { rerender } = render(<Subject />);

        rerender(<Subject value={new Date(2024, 7, 20)} />);
        expect(title()).toHaveTextContent('August 2024');
        expectSelected('20 August 2024');
        expect(day('20 August 2024')).toHaveAttribute('tabindex', '0');
        await tick();
        expect(document.body).toHaveFocus();

        // A value of the same day, as a new Date on every render, does not undo the user's navigation.
        await user.click(button('Next month'));
        expect(title()).toHaveTextContent('September 2024');
        rerender(<Subject value={new Date(2024, 7, 20, 15, 30)} />);
        expect(title()).toHaveTextContent('September 2024');
        expect(day('20 September 2024')).toHaveAttribute('tabindex', '0');

        // A value that goes away clears the selection and leaves the view.
        rerender(<Subject value={undefined} />);
        expect(title()).toHaveTextContent('September 2024');
        await user.click(button('Previous month'));
        expect(selected()).toEqual([]);

        // From no value to one, the view moves again.
        rerender(<Subject value={new Date(2025, 0, 1)} />);
        expect(title()).toHaveTextContent('January 2025');
        expectSelected('1 January 2025');
    },
    'min-max-dates': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const { unmount } = render(
            <Subject maxDate={new Date(2024, 5, 20)} minDate={new Date(2024, 5, 5)} onChange={onChange} />,
        );
        expect(day('4 June 2024')).toHaveAttribute('aria-disabled', 'true');
        expect(day('4 June 2024')).toHaveAttribute('data-disabled');
        expect(day('21 June 2024')).toHaveAttribute('aria-disabled', 'true');
        expect(day('5 June 2024')).not.toHaveAttribute('aria-disabled');
        await user.click(day('4 June 2024'));
        expect(onChange).not.toHaveBeenCalled();
        await user.click(day('20 June 2024'));
        expect(onChange).toHaveBeenCalledWith(new Date(2024, 5, 20));
        unmount();

        render(<Subject minDate={new Date(2999, 0, 15)} value={undefined} />);
        expect(title()).toHaveTextContent('January 2999');
    },
    'range-highlight': () => {
        render(<Subject range={{ start: new Date(2024, 5, 10), end: new Date(2024, 5, 12) }} />);
        expect(day('9 June 2024')).not.toHaveAttribute('data-in-range');
        expect(day('10 June 2024')).toHaveAttribute('data-range-start');
        expect(day('11 June 2024')).toHaveAttribute('data-in-range');
        expect(day('12 June 2024')).toHaveAttribute('data-range-end');
        expect(day('13 June 2024')).not.toHaveAttribute('data-in-range');
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<Calendar {...preset.propState} onChange={() => {}} />)();
        }
    },
});
