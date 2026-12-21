import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { spec } from './spec';
import { Input, InputProps } from '.';
import { Field } from '-/components/Field';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: Partial<InputProps>) => (
    <Input aria-label="Example label" name="input-name" onChange={() => {}} value="text value" {...props} />
);
const input = () => screen.getByRole('textbox');
const container = () => document.querySelector('[data-ptrn="input"]') as HTMLElement;
const clearButton = () => screen.queryByRole('button', { name: 'Clear' });

describe('Input (RTL)', () => {
    it('renders', () => {
        render(<Subject />);

        expect(screen.getByLabelText('Example label')).toBeInTheDocument();
    });

    // autoComplete took only off and on, so a field could not say it holds a name, an email or a phone number.
    it('passes an autocomplete token naming the field purpose to the input, and is off by default', () => {
        const { rerender } = render(<Subject />);
        expect(input()).toHaveAttribute('autocomplete', 'off');

        rerender(<Subject autoComplete="email" />);
        expect(input()).toHaveAttribute('autocomplete', 'email');

        rerender(<Subject autoComplete="shipping postal-code" />);
        expect(input()).toHaveAttribute('autocomplete', 'shipping postal-code');
    });
});

describeBehaviors(spec, {
    'renders-value': () => {
        render(<Subject placeholder="Type here" />);

        expect(input()).toHaveValue('text value');
        expect(input()).toHaveAttribute('name', 'input-name');
        expect(input()).toHaveAttribute('placeholder', 'Type here');

        render(<Subject id="email" type="email" />);
        expect(document.getElementById('email')).toHaveAttribute('type', 'email');
    },
    typing: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} value="" />);

        await user.type(input(), 'ab');
        expect(onChange.mock.calls.map((call) => call[0])).toEqual(['a', 'b']);
        expect(onChange.mock.calls[0][1]).toHaveProperty('target');
    },
    'clear-button': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.click(clearButton()!);
        expect(onChange).toHaveBeenCalledWith('');
        expect(input()).toHaveFocus();

        // It was a second Tab stop after every filled field.
        expect(clearButton()).toHaveAttribute('tabindex', '-1');
    },
    'no-clear-button': () => {
        const { rerender } = render(<Subject value="" />);
        expect(clearButton()).toBeNull();

        rerender(<Subject showClearButton={false} />);
        expect(clearButton()).toBeNull();

        rerender(<Subject disabled />);
        expect(clearButton()).toBeNull();

        rerender(<Subject readOnly />);
        expect(clearButton()).toBeNull();
    },
    'leading-trailing': () => {
        render(<Subject leading="$" trailing="%" />);

        expect(container().querySelector('[data-leading]')).toHaveTextContent('$');
        expect(container().querySelector('[data-trailing]')).toHaveTextContent('%');
    },
    states: () => {
        const { rerender } = render(<Subject disabled />);
        expect(input()).toBeDisabled();
        expect(container()).toHaveAttribute('data-disabled');

        rerender(<Subject readOnly />);
        expect(input()).toHaveAttribute('readonly');
        expect(container()).toHaveAttribute('data-readonly');

        rerender(<Subject invalid />);
        expect(input()).toHaveAttribute('aria-invalid', 'true');
        expect(container()).toHaveAttribute('data-invalid');
    },
    labelled: () => {
        const { rerender } = render(
            <Field controlId="email" label="Email address">
                <Input id="email" name="email" onChange={() => {}} value="" />
            </Field>,
        );
        expect(screen.getByRole('textbox', { name: 'Email address' })).not.toHaveAttribute('aria-label');

        rerender(<Subject aria-label="Search" />);
        expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
    },
    'character-count': () => {
        const { rerender } = render(<Subject id="name" maxLength={5} />);
        expect(input()).toHaveAttribute('maxlength', '5');
        expect(document.querySelector('[data-ptrn-utility="character-count"]')).toBeNull();

        rerender(<Subject id="name" maxLength={5} showCharacterCount value="abc" />);
        expect(input()).not.toHaveAttribute('maxlength');
        expect(input()).toHaveAccessibleDescription('You can enter up to 5 characters');
        expect(screen.getByText('2 characters left')).toBeInTheDocument();
        expect(input()).not.toHaveAttribute('aria-invalid');

        rerender(<Subject id="name" maxLength={5} showCharacterCount value="abcdefg" />);
        expect(screen.getByText('2 characters over limit')).toBeInTheDocument();
        expect(input()).toHaveAttribute('aria-invalid', 'true');
        expect(container()).toHaveAttribute('data-invalid');
    },
    'validation-checklist': () => {
        render(
            <Subject
                id="code"
                requirements={[
                    { label: 'One number', test: /\d/ },
                    { label: 'One uppercase letter', test: /[A-Z]/ },
                ]}
                requirementsHeading="Code requirements"
                value="abc1"
            />,
        );
        expect(input().getAttribute('aria-describedby')).toContain('code-validation-checklist');
        const items = screen.getAllByRole('listitem');
        expect(items[0]).toHaveAttribute('data-met');
        expect(items[1]).not.toHaveAttribute('data-met');
        expect(screen.getByRole('list', { name: 'Code requirements' })).toBeInTheDocument();
    },
    mask: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject mask="phone" onChange={onChange} value="123" />);

        await user.type(input(), 'a');
        expect(onChange).not.toHaveBeenCalled();

        await user.type(input(), '4');
        expect(onChange).toHaveBeenLastCalledWith('123-4', expect.anything());
        const mask = document.querySelector('[data-ptrn-utility="input-mask"]');
        expect(mask).toHaveAttribute('aria-hidden', 'true');
        expect(mask).toHaveTextContent('123-___-____');
    },
    'axe-clean': async () => {
        await hasNoBasicA11yIssues(<Subject />)();
        await hasNoBasicA11yIssues(
            <Field controlId="email" helperText="We never share it." label="Email address">
                <Input id="email" name="email" onChange={() => {}} value="maya.patel@example.com" />
            </Field>,
        )();
    },
});
