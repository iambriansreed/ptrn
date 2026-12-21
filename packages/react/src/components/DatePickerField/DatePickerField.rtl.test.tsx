import { presets } from './DatePickerFieldExample';
import { spec } from './spec';
import { DatePickerField } from '.';
import { FIELD_LABEL, FIELD_NAME, FieldTestProps, fieldBehaviors } from '-/rtl/fieldBehaviors';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: FieldTestProps) => (
    <DatePickerField label={FIELD_LABEL} name="example-field-name" onChange={() => {}} value="" {...props} />
);

describe('DatePickerField (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<Subject />));

    it('renders', () => {
        const { getAllByLabelText } = render(<Subject />);

        expect(getAllByLabelText('Example field label')[0]).toBeInTheDocument();
    });

    // Each input's default "Enter or choose date" aria-label used to win over its label.
    it('names each date input by its label, so two on one form are told apart', () => {
        render(
            <form>
                <DatePickerField label="Check in" name="check-in" onChange={() => {}} value="" />
                <DatePickerField label="Check out" name="check-out" onChange={() => {}} value="" />
            </form>,
        );

        expect(screen.getByRole('textbox', { name: 'Check in' })).toHaveAttribute('name', 'check-in');
        expect(screen.getByRole('textbox', { name: 'Check out' })).toHaveAttribute('name', 'check-out');
        expect(screen.queryByRole('textbox', { name: 'Enter or choose date' })).not.toBeInTheDocument();
    });
});

describeBehaviors(
    spec,
    fieldBehaviors({
        renderField: (props) => <Subject {...props} />,
        control: () => screen.getByRole('textbox', { name: FIELD_NAME }),
        presets: presets.map((preset) => (
            <DatePickerField key={preset.label} onChange={() => {}} {...preset.propState} />
        )),
    }),
);
