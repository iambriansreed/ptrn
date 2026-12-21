import { Field } from '.';
import { ComboBox } from '-/components/ComboBox';
import { Input } from '-/components/Input';
import { Select } from '-/components/Select';
import { Textarea } from '-/components/Textarea';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { render, screen } from '-/rtl/util';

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

    // Field rendered the helper text and the error with ids, but a control placed in a bare Field never pointed at them,
    // so a screen reader never read them. Only the *Field components linked them.
    it.each([
        ['Input', (id: string) => <Input id={id} name="name" onChange={() => {}} value="" />, 'textbox'],
        ['Textarea', (id: string) => <Textarea id={id} name="name" onChange={() => {}} value="" />, 'textbox'],
        [
            'ComboBox',
            (id: string) => <ComboBox id={id} name="name" onChange={() => {}} options={[]} value={undefined} />,
            'combobox',
        ],
        [
            'Select',
            (id: string) => <Select id={id} name="name" onChange={() => {}} options={[]} value={undefined} />,
            'combobox',
        ],
    ] as const)('links its helper text and error to a %s inside it', (_name, control, role) => {
        const { rerender } = render(
            <Field controlId="bare" helperText="For example, 12345." label="ZIP code">
                {control('bare')}
            </Field>,
        );
        const element = () => screen.getAllByRole(role)[0];
        expect(element()).toHaveAccessibleDescription('For example, 12345.');
        expect(element()).not.toHaveAttribute('aria-invalid');

        rerender(
            <Field controlId="bare" errorMessage="Enter a ZIP code." helperText="For example, 12345." label="ZIP code">
                {control('bare')}
            </Field>,
        );
        expect(element()).toHaveAttribute(
            'aria-errormessage',
            document.querySelector('[data-ptrn="inline-alert"]')?.id,
        );
        expect(element()).toHaveAttribute('aria-invalid', 'true');
    });

    it('does not describe a control it does not label', () => {
        render(
            <Field controlId="other" helperText="For example, 12345." label="ZIP code">
                <Input aria-label="Not this one" id="mine" name="name" onChange={() => {}} value="" />
            </Field>,
        );
        expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
    });
});
