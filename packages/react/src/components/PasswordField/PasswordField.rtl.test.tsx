import { presets } from './PasswordFieldExample';
import { spec } from './spec';
import { PasswordField } from '.';
import { FIELD_LABEL, FIELD_NAME, FieldTestProps, fieldBehaviors } from '-/rtl/fieldBehaviors';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: FieldTestProps) => (
    <PasswordField label={FIELD_LABEL} name="example-field-name" onChange={() => {}} value="" {...props} />
);

describe('PasswordField (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<Subject />));

    it('renders', () => {
        const { getAllByLabelText } = render(<Subject />);

        expect(getAllByLabelText('Example field label')[0]).toBeInTheDocument();
    });

    it('passes autoComplete to the input', () => {
        render(
            <PasswordField
                autoComplete="new-password"
                label="New password"
                name="password"
                onChange={() => {}}
                value=""
            />,
        );

        expect(screen.getByLabelText('New password')).toHaveAttribute('autocomplete', 'new-password');
    });
});

describeBehaviors(
    spec,
    fieldBehaviors({
        renderField: (props) => <Subject {...props} />,
        control: () => screen.getByLabelText(FIELD_NAME, { selector: 'input' }),
        presets: presets.map((preset) => (
            <PasswordField key={preset.label} onChange={() => {}} {...preset.propState} />
        )),
    }),
);
