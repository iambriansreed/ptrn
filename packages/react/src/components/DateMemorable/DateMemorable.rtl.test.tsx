import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { spec } from './spec';
import { DateMemorable, DateMemorableProps, dateMemorableToDate } from '.';
import { DateMemorableField } from '-/components/DateMemorableField';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: Partial<DateMemorableProps>) => (
    <DateMemorable
        aria-label="Date of birth"
        id="birthday"
        name="birthday"
        onChange={() => {}}
        value={{ month: '01', day: '19', year: '2000' }}
        {...props}
    />
);

describeBehaviors(spec, {
    'renders-parts': () => {
        render(<Subject />);

        const group = screen.getByRole('group', { name: 'Date of birth' });
        expect(group).toBeInTheDocument();
        expect(screen.getByRole('combobox', { name: /Month/ })).toHaveTextContent('01 - January');
        expect(screen.getByRole('textbox', { name: 'Day' })).toHaveValue('19');
        expect(screen.getByRole('textbox', { name: 'Year' })).toHaveValue('2000');
        expect(screen.getByRole('textbox', { name: 'Day' })).toHaveAttribute('inputmode', 'numeric');
    },
    typing: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} value={{ month: '', day: '', year: '' }} />);

        await user.type(screen.getByRole('textbox', { name: 'Day' }), '7');
        expect(onChange).toHaveBeenLastCalledWith({ month: '', day: '7', year: '' });

        await user.type(screen.getByRole('textbox', { name: 'Year' }), 'x');
        expect(onChange).toHaveBeenLastCalledWith({ month: '', day: '', year: '' });
    },
    'choose-month': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} value={{ month: '', day: '', year: '' }} />);

        await user.click(screen.getByRole('combobox', { name: /Month/ }));
        await user.click(await screen.findByRole('option', { name: '03 - March' }));
        expect(onChange).toHaveBeenLastCalledWith({ month: '03', day: '', year: '' });
    },
    'to-date': () => {
        expect(dateMemorableToDate({ month: '01', day: '19', year: '2000' })).toEqual(new Date(2000, 0, 19));
        expect(dateMemorableToDate({ month: '02', day: '30', year: '2000' })).toBeUndefined();
        expect(dateMemorableToDate({ month: '02', day: '3', year: '20' })).toBeUndefined();
        expect(dateMemorableToDate({ month: '', day: '3', year: '2000' })).toBeUndefined();
    },
    'axe-clean': async () => {
        await hasNoBasicA11yIssues(<Subject />)();
        await hasNoBasicA11yIssues(
            <DateMemorableField
                errorMessage="Enter a real date."
                label="Date of birth"
                name="dob"
                onChange={() => {}}
                value={{ month: '02', day: '30', year: '2000' }}
            />,
        )();
    },
});
