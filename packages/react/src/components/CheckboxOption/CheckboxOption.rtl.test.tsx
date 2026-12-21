import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { CheckboxOption, CheckboxOptionProps } from './CheckboxOption';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: Partial<CheckboxOptionProps>) => (
    <CheckboxOption
        checked
        description="One email a week. You can unsubscribe at any time."
        label="Subscribe to the newsletter"
        name="newsletter"
        onChange={() => {}}
        value="subscribed"
        {...props}
    />
);

describe('CheckboxOption (RTL)', () => {
    it('renders', () => {
        render(<Subject />);

        expect(screen.getByText('Subscribe to the newsletter')).toBeInTheDocument();
    });

    // The label was cut to one line, with the rest only in a tooltip; it wraps, as a USWDS checkbox label does.
    it('lets the label wrap instead of truncating it', () => {
        render(<Subject />);

        expect(screen.getByText('Subscribe to the newsletter')).not.toHaveAttribute('data-truncated');
    });
});

describeBehaviors(spec, {
    renders: () => {
        render(<Subject />);

        expect(screen.getByText('One email a week. You can unsubscribe at any time.')).toBeInTheDocument();
        const control = screen.getByRole('checkbox', { name: 'Subscribe to the newsletter' });
        expect(control).toBeChecked();
        expect(control).toHaveAccessibleDescription('One email a week. You can unsubscribe at any time.');
    },
    toggle: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject checked={false} onChange={onChange} />);

        await user.click(screen.getByText('Subscribe to the newsletter'));
        expect(onChange).toHaveBeenLastCalledWith(true, expect.anything());

        screen.getByRole('checkbox').focus();
        await user.keyboard(' ');
        expect(onChange).toHaveBeenCalledTimes(2);
    },
    disabled: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject disabled onChange={onChange} />);

        expect(screen.getByRole('checkbox')).toBeDisabled();
        expect(document.querySelector('[data-ptrn="list-item"]')).toHaveAttribute('data-disabled');
        await user.click(screen.getByText('Subscribe to the newsletter'));
        expect(onChange).not.toHaveBeenCalled();
    },
    'axe-clean': hasNoBasicA11yIssues(<Subject />),
});
