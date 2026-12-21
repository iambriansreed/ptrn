import { Field } from '.';
import { Input } from '-/components/Input';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { render } from '-/rtl/util';

const TestBed = () => (
    <Field
        controlId="example-field-id"
        errorMessage="Enter a project name."
        helperText="Use a short name your team will recognize."
        label="Project name"
    >
        <Input id="example-field-id" name="example-text" onChange={() => {}} value="Website redesign" />
    </Field>
);

describe('Field (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<TestBed />));

    it('renders', () => {
        const { getByText } = render(<TestBed />);

        expect(getByText('Project name')).toBeInTheDocument();
    });
});
