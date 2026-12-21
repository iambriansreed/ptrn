import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { format } from 'date-fns';
import { DatePicker, DatePickerProps } from './DatePicker';
import { spec } from './spec';
import { Field } from '-/components/Field';
import { describeBehaviors } from '-/rtl/spec';
import { fireEvent, render, screen, waitFor } from '-/rtl/util';

const Subject = (props: Partial<DatePickerProps>) => (
    <DatePicker id="date" name="date" onChange={() => {}} value="01/21/2026" {...props} />
);

const input = () => screen.getByRole('textbox', { name: 'Enter or choose date' });
const toggle = () => screen.getByRole('button', { name: 'Toggle calendar' });
const calendar = () => screen.queryByRole('dialog', { name: 'Choose date' });
// The popup is positioned a tick after it mounts: role queries skip it and it refuses pointer events until then.
const openCalendar = async () => {
    const dialog = await screen.findByRole('dialog', { name: 'Choose date' });
    await waitFor(() => expect(dialog).toHaveStyle({ pointerEvents: 'auto' }));
    return dialog;
};
// A day is a cell labelled with its full date.
const day = (label: string) => screen.findByLabelText(label);

describe('DatePicker (RTL)', () => {
    it('renders', () => {
        render(<Subject placeholder="Select date" />);

        expect(screen.getByPlaceholderText('Select date')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'renders-input': () => {
        const { rerender } = render(<Subject />);

        expect(input()).toHaveValue('01/21/2026');
        expect(input()).toHaveAttribute('placeholder', 'mm/dd/yyyy');

        // The default aria-label used to win over the Field label, so every date on a form had the same name.
        rerender(
            <Field controlId="date" label="Departure date">
                <Subject />
            </Field>,
        );
        expect(screen.getByRole('textbox', { name: 'Departure date' })).toHaveValue('01/21/2026');

        // A consumer aria-label still wins over the Field label, as it does on a native input.
        rerender(
            <Field controlId="date" label="Departure date">
                <Subject aria-label="Leaving on" />
            </Field>,
        );
        expect(screen.getByRole('textbox', { name: 'Leaving on' })).toBeInTheDocument();
    },
    typing: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} value="" />);

        await user.type(input(), '12');
        expect(onChange.mock.calls.map((call) => call[0])).toEqual(['1', '2']);
    },
    'toggle-calendar': async () => {
        const user = userEvent.setup();
        render(<Subject />);

        expect(calendar()).not.toBeInTheDocument();
        await user.click(toggle());
        expect(await openCalendar()).toHaveAttribute('aria-modal', 'true');
        await waitFor(() => expect(calendar()).toContainElement(document.activeElement as HTMLElement));

        await user.click(toggle());
        await waitFor(() => expect(calendar()).not.toBeInTheDocument());
    },
    'pick-date': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.click(toggle());
        await openCalendar();
        await user.click(await day('15 January 2026'));
        expect(onChange).toHaveBeenCalledWith('01/15/2026');
        await waitFor(() => expect(calendar()).not.toBeInTheDocument());
    },
    'stays-open': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject closeCalendarOnChange={false} onChange={onChange} />);

        await user.click(toggle());
        await openCalendar();
        await user.click(await day('15 January 2026'));
        expect(onChange).toHaveBeenCalledWith('01/15/2026');
        expect(calendar()).toBeInTheDocument();
    },
    'calendar-shows-value': async () => {
        const user = userEvent.setup();
        const selected = () => Array.from(calendar()!.querySelectorAll('[data-selected], [aria-selected]'));
        const { unmount } = render(<Subject />);

        await user.click(toggle());
        expect(await openCalendar()).toHaveTextContent('January 2026');
        expect(selected()).toEqual([await day('21 January 2026')]);
        unmount();

        // Today is only where the calendar opens: with nothing typed, nothing is chosen.
        render(<Subject value="" />);
        await user.click(toggle());
        expect(await openCalendar()).toHaveTextContent(format(new Date(), 'MMMM yyyy'));
        expect(await day(format(new Date(), 'd MMMM yyyy'))).toHaveAttribute('tabindex', '0');
        expect(selected()).toHaveLength(0);
    },
    'outside-click-closes': async () => {
        const user = userEvent.setup();
        render(
            <>
                <Subject />
                <p>Outside</p>
            </>,
        );

        await user.click(toggle());
        expect(await openCalendar()).toBeInTheDocument();
        fireEvent.mouseDown(screen.getByText('Outside'));
        await waitFor(() => expect(calendar()).not.toBeInTheDocument());
    },
    'disabled-readonly': () => {
        const { rerender } = render(<Subject disabled />);
        expect(input()).toBeDisabled();
        expect(screen.queryByRole('button', { name: 'Toggle calendar' })).not.toBeInTheDocument();

        rerender(<Subject readOnly />);
        expect(input()).toHaveAttribute('readonly');
        expect(screen.queryByRole('button', { name: 'Toggle calendar' })).not.toBeInTheDocument();
    },
    'min-max-dates': async () => {
        const user = userEvent.setup();
        render(
            <Subject maxDate="01/25/2026" minDate="01/10/2026" range={{ start: '01/12/2026', end: '01/21/2026' }} />,
        );
        await user.click(toggle());
        await openCalendar();
        expect(await day('9 January 2026')).toHaveAttribute('aria-disabled', 'true');
        expect(await day('26 January 2026')).toHaveAttribute('aria-disabled', 'true');
        expect(await day('10 January 2026')).not.toHaveAttribute('aria-disabled');
        expect(await day('15 January 2026')).toHaveAttribute('data-in-range');
    },
    'axe-clean': async () => {
        const user = userEvent.setup();
        const { container } = render(<Subject />);
        await user.click(toggle());
        const { axe } = await import('jest-axe');
        expect(await axe(container)).toHaveNoViolations();
    },
});
