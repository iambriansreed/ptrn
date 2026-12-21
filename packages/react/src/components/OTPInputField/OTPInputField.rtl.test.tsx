import { presets } from './OTPInputFieldExample';
import { spec } from './spec';
import { OTPInputField } from '.';
import { FIELD_LABEL, FieldTestProps, fieldBehaviors } from '-/rtl/fieldBehaviors';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: FieldTestProps) => (
    <OTPInputField
        defaultValue=""
        label={FIELD_LABEL}
        length={4}
        name="example-field-name"
        onChange={() => {}}
        {...props}
    />
);

describe('OTPInputField (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<Subject />));

    it('renders', () => {
        const { getAllByLabelText } = render(<Subject />);

        expect(getAllByLabelText('Example field label')[0]).toBeInTheDocument();
    });

    // The default "OTP input" aria-label used to win over the label, on the group and on every cell.
    it('names the group and each cell by the label', () => {
        render(<OTPInputField defaultValue="" label="Verification code" length={4} name="code" onChange={() => {}} />);

        expect(screen.getByRole('group', { name: 'Verification code' })).toBeInTheDocument();
        screen.getAllByRole('textbox').forEach((cell, index) => {
            expect(cell).toHaveAccessibleName(`Verification code digit ${index + 1}`);
        });
    });
});

describeBehaviors(
    spec,
    fieldBehaviors({
        renderField: (props) => <Subject {...props} />,
        control: () => screen.getByRole('textbox', { name: new RegExp(`^${FIELD_LABEL}.* digit 1$`) }),
        presets: presets.map((preset) => (
            <OTPInputField key={preset.label} onChange={() => {}} {...preset.propState} />
        )),
    }),
);
