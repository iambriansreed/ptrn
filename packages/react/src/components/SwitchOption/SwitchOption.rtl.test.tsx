import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { SwitchOption, SwitchOptionProps } from './SwitchOption';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Subject = (props: Partial<SwitchOptionProps>) => (
    <SwitchOption checked label="Dark mode" name="dark" onChange={() => {}} value="on" {...props} />
);

describe('SwitchOption (RTL)', () => {
    it('renders', () => {
        render(<Subject />);

        expect(screen.getByLabelText('Dark mode')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    renders: () => {
        render(<Subject description="Easier on the eyes at night." />);

        expect(screen.getByText('Easier on the eyes at night.')).toBeInTheDocument();
        // The description was folded into the name, so it was read as part of the name every time.
        const control = screen.getByRole('switch', { name: 'Dark mode' });
        expect(control).toBeChecked();
        expect(control).toHaveAccessibleDescription('Easier on the eyes at night.');
    },
    toggle: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject checked={false} onChange={onChange} />);

        await user.click(screen.getByText('Dark mode'));
        expect(onChange).toHaveBeenLastCalledWith(true, expect.anything());

        screen.getByRole('switch').focus();
        await user.keyboard(' ');
        expect(onChange).toHaveBeenCalledTimes(2);
    },
    disabled: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject disabled onChange={onChange} />);

        expect(screen.getByRole('switch')).toBeDisabled();
        expect(document.querySelector('[data-ptrn="list-item"]')).toHaveAttribute('data-disabled');
        await user.click(screen.getByText('Dark mode'));
        expect(onChange).not.toHaveBeenCalled();
    },
    'axe-clean': hasNoBasicA11yIssues(<Subject />),
});
