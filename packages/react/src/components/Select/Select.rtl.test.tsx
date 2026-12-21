import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { presets } from './SelectExample';
import { spec } from './spec';
import { Select, SelectProps } from '.';
import { Field } from '-/components/Field';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { fireEvent, render, screen, waitFor } from '-/rtl/util';

const OPTIONS = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta', disabled: true },
    { value: 'c', label: 'Gamma' },
];

const Subject = (props: Partial<SelectProps>) => (
    <Select
        aria-label="Letter"
        name="letter"
        onChange={() => {}}
        options={OPTIONS}
        placeholder="Pick one"
        value=""
        {...props}
    />
);

const control = () => screen.getByRole('combobox');
const listbox = () => document.querySelector('[role="listbox"]') as HTMLElement;
const isOpen = () => control().getAttribute('aria-expanded') === 'true';
// The list is positioned a tick after it opens and refuses pointer events until then.
const openList = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(control());
    await waitFor(() => expect(listbox()).toHaveStyle({ pointerEvents: 'auto' }));
};

describe('Select (RTL)', () => {
    it('renders the placeholder', () => {
        render(<Select {...presets[0].propState} name="example" onChange={() => {}} placeholder="Select an option" />);

        expect(screen.getByText('Select an option')).toBeInTheDocument();
    });

    // aria-errormessage is only read when the control is aria-invalid.
    it('marks the combobox aria-invalid when invalid', () => {
        render(<Subject invalid />);

        expect(control()).toHaveAttribute('aria-invalid', 'true');
    });
});

describeBehaviors(spec, {
    'closed-by-default': () => {
        render(<Subject />);

        expect(isOpen()).toBe(false);
        expect(control()).not.toHaveAttribute('aria-controls');
        expect(listbox()).toHaveStyle({ display: 'none' });
    },
    'opens-on-click': async () => {
        const user = userEvent.setup();
        render(<Subject />);

        await user.click(control());
        expect(isOpen()).toBe(true);
        expect(control()).toHaveAttribute('aria-controls', listbox().id);
        await waitFor(() => expect(listbox()).not.toHaveStyle({ display: 'none' }));
        expect(screen.getAllByRole('option')).toHaveLength(3);
    },
    'select-option': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await openList(user);
        await user.click(screen.getByRole('option', { name: 'Gamma' }));
        expect(onChange).toHaveBeenCalledWith('c');
        await waitFor(() => expect(isOpen()).toBe(false));
    },
    'shows-selection': () => {
        const { rerender } = render(<Subject />);
        expect(control()).toHaveTextContent('Pick one');
        expect(document.querySelector('input[name="letter"]')).toHaveValue('');

        rerender(<Subject value="c" />);
        expect(control()).toHaveTextContent('Gamma');
        expect(document.querySelector('input[name="letter"]')).toHaveValue('c');
    },
    keyboard: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.tab();
        expect(control()).toHaveFocus();
        await user.keyboard('{Enter}');
        expect(isOpen()).toBe(true);
        const alpha = await screen.findByRole('option', { name: 'Alpha' });
        expect(control()).toHaveAttribute('aria-activedescendant', alpha.id);

        await user.keyboard('{ArrowDown}');
        // Beta is disabled, so the active option skips to Gamma.
        expect(control()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Gamma' }).id);
        await user.keyboard('{ArrowUp}');
        expect(control()).toHaveAttribute('aria-activedescendant', alpha.id);

        await user.keyboard('{ArrowDown}');
        await user.keyboard('{Enter}');
        expect(onChange).toHaveBeenCalledWith('c');
        await waitFor(() => expect(isOpen()).toBe(false));
    },
    'outside-click-closes': async () => {
        const user = userEvent.setup();
        render(
            <>
                <Subject />
                <p>Outside</p>
            </>,
        );

        await user.click(control());
        expect(isOpen()).toBe(true);
        fireEvent.mouseDown(screen.getByText('Outside'));
        await waitFor(() => expect(isOpen()).toBe(false));
    },
    'disabled-readonly': async () => {
        const user = userEvent.setup();
        const { rerender } = render(<Subject disabled />);

        expect(control()).toHaveAttribute('aria-disabled', 'true');
        await user.click(control());
        expect(isOpen()).toBe(false);

        rerender(<Subject readOnly />);
        expect(control()).toHaveAttribute('aria-readonly', 'true');
        await user.click(control());
        expect(isOpen()).toBe(false);
    },
    'disabled-option': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await openList(user);
        await user.click(screen.getByRole('option', { name: 'Beta' }));
        expect(onChange).not.toHaveBeenCalled();
    },
    labelled: () => {
        const { rerender } = render(<Subject />);
        expect(control()).toHaveAccessibleName('Letter Pick one');

        rerender(<Subject value="a" />);
        expect(control()).toHaveAccessibleName('Letter Alpha');

        rerender(<Subject aria-label={undefined} />);
        expect(control()).toHaveAccessibleName('Pick one');

        // Two selects on one form were both "Select one": inside a Field the visible label names each, then its value.
        rerender(
            <form>
                <Field controlId="from" label="From">
                    <Subject aria-label={undefined} id="from" value="a" />
                </Field>
                <Field controlId="to" label="To" required>
                    <Subject aria-label={undefined} id="to" />
                </Field>
            </form>,
        );
        expect(screen.getByRole('combobox', { name: 'From Alpha' })).toBeInTheDocument();
        expect(screen.getByRole('combobox', { name: 'To (Required) Pick one' })).toBeInTheDocument();

        // A consumer aria-label still wins over the Field label, as it does on a native input.
        rerender(
            <Field controlId="from" label="From">
                <Subject aria-label="Origin" id="from" value="a" />
            </Field>,
        );
        expect(control()).toHaveAccessibleName('Origin Alpha');

        // A Field that labels another control leaves the select's own name alone.
        rerender(
            <Field controlId="other" label="From">
                <Subject id="from" />
            </Field>,
        );
        expect(control()).toHaveAccessibleName('Letter Pick one');

        // A consumer aria-labelledby is read before the value too.
        rerender(
            <>
                <span id="heading">Destination</span>
                <Subject aria-label={undefined} aria-labelledby="heading" id="to" value="c" />
            </>,
        );
        expect(control()).toHaveAccessibleName('Destination Gamma');
    },
    native: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(
            <Field controlId="native-letter" label="Letter">
                <Subject id="native-letter" invalid native onChange={onChange} required />
            </Field>,
        );

        const select = screen.getByRole('combobox', { name: 'Letter' }) as HTMLSelectElement;
        expect(select.tagName).toBe('SELECT');
        expect(select).toHaveAttribute('name', 'letter');
        expect(select).toBeRequired();
        expect(select).toHaveAttribute('aria-invalid', 'true');
        expect([...select.options].map((option) => [option.value, option.text])).toEqual([
            ['', 'Pick one'],
            ['a', 'Alpha'],
            ['b', 'Beta'],
            ['c', 'Gamma'],
        ]);
        expect(select.options[2]).toBeDisabled();

        await user.selectOptions(select, 'c');
        expect(onChange).toHaveBeenCalledWith('c', expect.anything());
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(
                <Select {...preset.propState} aria-label="Example" name="example" onChange={() => {}} />,
            )();
        }
    },
});
