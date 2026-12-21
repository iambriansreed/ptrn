import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { spec } from './spec';
import { DatePickerRange, DatePickerRangeProps } from '.';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen, waitFor, within } from '-/rtl/util';

const Subject = (props: Partial<DatePickerRangeProps>) => (
    <DatePickerRange
        aria-label="Event dates"
        id="event"
        name="event"
        onChange={() => {}}
        value={{ start: '03/10/2026', end: '03/14/2026' }}
        {...props}
    />
);

const openCalendar = async (field: 'End date' | 'Start date') => {
    const user = userEvent.setup();
    const group = screen.getByRole('textbox', { name: field }).closest('[data-ptrn="date-picker"]') as HTMLElement;
    await user.click(within(group).getByRole('button', { name: 'Toggle calendar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Choose date' });
    await waitFor(() => expect(dialog).toHaveStyle({ pointerEvents: 'auto' }));
    return dialog;
};

describeBehaviors(spec, {
    'label-and-error': () => {
        render(<Subject aria-label={undefined} errorMessage="Choose dates within the season." label="Trip dates" />);

        expect(document.querySelector('legend')).toHaveTextContent('Trip dates');
        expect(document.querySelector('[data-ptrn="date-picker-range"]')).toHaveAccessibleName('Trip dates');
        for (const name of ['Start date', 'End date']) {
            const field = screen.getByRole('textbox', { name });
            expect(field).toHaveAttribute('aria-invalid', 'true');
            expect(field).toHaveAccessibleErrorMessage('Choose dates within the season.');
        }
        expect(screen.getAllByText('Choose dates within the season.')).toHaveLength(1);
    },
    'renders-both': () => {
        render(<Subject />);

        expect(screen.getByRole('group', { name: 'Event dates' })).toBeInTheDocument();
        expect(screen.getByRole('textbox', { name: 'Start date' })).toHaveValue('03/10/2026');
        expect(screen.getByRole('textbox', { name: 'End date' })).toHaveValue('03/14/2026');
    },
    typing: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} value={{ start: '03/10/2026', end: '' }} />);

        await user.type(screen.getByRole('textbox', { name: 'End date' }), '0');
        expect(onChange).toHaveBeenLastCalledWith({ start: '03/10/2026', end: '0' });
    },
    'start-limits-end': async () => {
        render(<Subject />);

        const endCalendar = await openCalendar('End date');
        expect(within(endCalendar).getByLabelText('9 March 2026')).toHaveAttribute('aria-disabled', 'true');
        expect(within(endCalendar).getByLabelText('10 March 2026')).not.toHaveAttribute('aria-disabled');
        expect(within(endCalendar).getByLabelText('12 March 2026')).toHaveAttribute('data-in-range');
        expect(within(endCalendar).getByLabelText('15 March 2026')).not.toHaveAttribute('data-in-range');
    },
    'end-before-start': () => {
        render(<Subject value={{ start: '03/10/2026', end: '03/01/2026' }} />);

        const end = screen.getByRole('textbox', { name: 'End date' });
        expect(end).toHaveAttribute('aria-invalid', 'true');
        expect(document.getElementById(end.getAttribute('aria-errormessage')!)).toHaveTextContent(
            'Choose an end date on or after 03/10/2026.',
        );
    },
    'axe-clean': hasNoBasicA11yIssues(<Subject />),
});
