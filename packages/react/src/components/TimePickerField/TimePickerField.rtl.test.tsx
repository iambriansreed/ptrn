import { presets } from './TimePickerFieldExample';
import { spec } from './spec';
import { TimePickerField } from '.';
import { FIELD_LABEL, FIELD_NAME, FieldTestProps, fieldBehaviors } from '-/rtl/fieldBehaviors';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: FieldTestProps) => (
    <TimePickerField label={FIELD_LABEL} name="example-field-name" onChange={() => {}} value="" {...props} />
);

describe('TimePickerField (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<Subject />));

    it('renders', () => {
        const { getAllByLabelText } = render(<Subject />);

        expect(getAllByLabelText('Example field label')[0]).toBeInTheDocument();
    });

    // Each group's default "Time picker" aria-label used to win, and the label's for points at a hidden input.
    it('names each time group by its label, so two on one form are told apart', () => {
        render(
            <form>
                <TimePickerField label="Opens at" name="opens" onChange={() => {}} value="09:00" />
                <TimePickerField label="Closes at" name="closes" onChange={() => {}} value="17:30" />
            </form>,
        );

        expect(screen.getByRole('group', { name: 'Opens at' })).toHaveAttribute('data-value', '09:00');
        expect(screen.getByRole('group', { name: 'Closes at' })).toHaveAttribute('data-value', '17:30');
        expect(screen.queryByRole('group', { name: 'Time picker' })).not.toBeInTheDocument();
    });
});

describeBehaviors(
    spec,
    fieldBehaviors({
        renderField: (props) => <Subject {...props} />,
        control: () => screen.getByRole('group', { name: FIELD_NAME }),
        presets: presets.map((preset) => (
            <TimePickerField key={preset.label} onChange={() => {}} {...preset.propState} />
        )),
        errorReference: 'aria-describedby',
    }),
);
