import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { spec } from './spec';
import { DateMemorableField, DateMemorableFieldProps } from '.';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const EMPTY = { month: '', day: '', year: '' };
const Subject = (props: Partial<DateMemorableFieldProps>) => (
    <DateMemorableField label="Date of birth" name="dob" onChange={() => {}} value={EMPTY} {...props} />
);
const parts = () => [
    screen.getByRole('combobox', { name: /^Month/ }),
    screen.getByRole('textbox', { name: 'Day' }),
    screen.getByRole('textbox', { name: 'Year' }),
];

describe('DateMemorableField (RTL)', () => {
    it('renders', () => {
        render(<Subject />);

        expect(screen.getAllByText('Date of birth')[0]).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'legend-names-group': () => {
        render(<Subject />);

        const fieldset = screen
            .getAllByRole('group', { name: 'Date of birth' })
            .find((el) => el.tagName === 'FIELDSET');
        expect(fieldset).toBeDefined();
        for (const part of parts()) expect(fieldset).toContainElement(part);
        expect(screen.queryByRole('group', { name: 'Date' })).not.toBeInTheDocument();
        expect(document.querySelector('[data-ptrn="date-memorable"]')).toHaveAccessibleName('Date of birth');
    },
    'helper-text': () => {
        render(<Subject helperText="For example: January 19 2000" />);

        expect(screen.getByText('For example: January 19 2000')).toBeInTheDocument();
        for (const part of parts()) expect(part).toHaveAccessibleDescription('For example: January 19 2000');
    },
    'error-message': () => {
        render(<Subject errorMessage="Enter a real date." helperText="For example: January 19 2000" />);

        const alert = screen.getByRole('alert');
        expect(alert).toHaveTextContent('Enter a real date.');
        expect(screen.queryByText('For example: January 19 2000')).not.toBeInTheDocument();
        for (const part of parts()) {
            expect(part).toHaveAttribute('aria-invalid', 'true');
            expect(part).toHaveAttribute('aria-errormessage', alert.id);
        }
    },
    required: () => {
        render(<Subject required />);

        expect(
            screen.getAllByRole('group', { name: 'Date of birth (Required)' }).some((el) => el.tagName === 'FIELDSET'),
        ).toBe(true);
    },
    'label-trailing': () => {
        render(<Subject labelTrailing="Optional" />);

        expect(screen.getByText('Optional')).toHaveAttribute('aria-hidden', 'true');
        expect(screen.getAllByRole('group', { name: 'Date of birth' }).length).toBeGreaterThan(0);
    },
    typing: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.type(screen.getByRole('textbox', { name: 'Day' }), '7');
        expect(onChange).toHaveBeenLastCalledWith({ month: '', day: '7', year: '' });
    },
    'axe-clean': async () => {
        await hasNoBasicA11yIssues(<Subject helperText="For example: January 19 2000" />)();
        await hasNoBasicA11yIssues(
            <Subject errorMessage="Enter a real date." value={{ month: '02', day: '30', year: '2000' }} />,
        )();
    },
});
