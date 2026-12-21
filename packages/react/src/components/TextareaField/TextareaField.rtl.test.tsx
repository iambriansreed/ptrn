import { presets } from './TextareaFieldExample';
import { spec } from './spec';
import { TextareaField } from '.';
import { FIELD_LABEL, FIELD_NAME, FieldTestProps, fieldBehaviors } from '-/rtl/fieldBehaviors';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: FieldTestProps) => (
    <TextareaField label={FIELD_LABEL} name="example-field-name" onChange={() => {}} value="" {...props} />
);

describe('TextareaField (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<Subject />));

    it('renders', () => {
        const { getAllByLabelText } = render(<Subject />);

        expect(getAllByLabelText('Example field label')[0]).toBeInTheDocument();
    });
});

describeBehaviors(
    spec,
    fieldBehaviors({
        renderField: (props) => <Subject {...props} />,
        control: () => screen.getByRole('textbox', { name: FIELD_NAME }),
        presets: presets.map((preset) => (
            <TextareaField key={preset.label} onChange={() => {}} {...preset.propState} />
        )),
    }),
);
