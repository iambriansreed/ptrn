import { presets } from './InputFieldExample';
import { spec } from './spec';
import { InputField } from '.';
import { FIELD_LABEL, FIELD_NAME, FieldTestProps, fieldBehaviors } from '-/rtl/fieldBehaviors';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: FieldTestProps) => (
    <InputField label={FIELD_LABEL} name="example-field-name" onChange={() => {}} value="" {...props} />
);

describe('InputField (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<Subject />));

    it('renders', () => {
        const { getAllByLabelText } = render(<Subject />);

        expect(getAllByLabelText('Example field label')[0]).toBeInTheDocument();
    });

    it('passes autocomplete tokens to the input, so a field can name its purpose', () => {
        render(
            <form>
                <InputField autoComplete="name" label="Full name" name="name" onChange={() => {}} value="" />
                <InputField autoComplete="email" label="Email" name="email" onChange={() => {}} value="" />
            </form>,
        );

        expect(screen.getByRole('textbox', { name: 'Full name' })).toHaveAttribute('autocomplete', 'name');
        expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('autocomplete', 'email');
    });
});

describeBehaviors(
    spec,
    fieldBehaviors({
        renderField: (props) => <Subject {...props} />,
        control: () => screen.getByRole('textbox', { name: FIELD_NAME }),
        presets: presets.map((preset) => <InputField key={preset.label} onChange={() => {}} {...preset.propState} />),
    }),
);
