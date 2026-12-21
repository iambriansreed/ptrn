import { presets } from './InputNumberFieldExample';
import { spec } from './spec';
import { InputNumberField } from '.';
import { FIELD_LABEL, FIELD_NAME, FieldTestProps, fieldBehaviors } from '-/rtl/fieldBehaviors';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: FieldTestProps) => (
    <InputNumberField label={FIELD_LABEL} name="example-field-name" onChange={() => {}} value={0} {...props} />
);

describe('InputNumberField (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<Subject />));

    it('renders', () => {
        const { getAllByLabelText } = render(<Subject />);

        expect(getAllByLabelText('Example field label')[0]).toBeInTheDocument();
    });

    // Each input's default "Input number" aria-label used to win over its label.
    it('names each number input by its label, so two on one form are told apart', () => {
        render(
            <form>
                <InputNumberField label="Adults" name="adults" onChange={() => {}} value={2} />
                <InputNumberField label="Children" name="children" onChange={() => {}} value={0} />
            </form>,
        );

        expect(screen.getByRole('spinbutton', { name: 'Adults' })).toHaveValue(2);
        expect(screen.getByRole('spinbutton', { name: 'Children' })).toHaveValue(0);
        expect(screen.queryByRole('spinbutton', { name: 'Input number' })).not.toBeInTheDocument();
    });
});

describeBehaviors(
    spec,
    fieldBehaviors({
        renderField: (props) => <Subject {...props} />,
        control: () => screen.getByRole('spinbutton', { name: FIELD_NAME }),
        presets: presets.map((preset) => (
            <InputNumberField key={preset.label} onChange={() => {}} {...preset.propState} />
        )),
    }),
);
