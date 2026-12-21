import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { useState } from 'react';
import { ComboBox, ComboBoxProps } from './ComboBox';
import { FRUITS } from './ComboBoxExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen, waitFor } from '-/rtl/util';

/** A ComboBox that keeps its value, as an app would. */
function Stateful({ onChange, value: initial, ...props }: Partial<ComboBoxProps>) {
    const [value, setValue] = useState<string | undefined>(initial);
    return (
        <>
            <ComboBox
                aria-label="Fruit"
                name="fruit"
                onChange={(next, option) => {
                    setValue(next);
                    onChange?.(next, option);
                }}
                options={FRUITS}
                value={value}
                {...props}
            />
            <button type="button">Elsewhere</button>
        </>
    );
}

const field = () => screen.getByRole('combobox', { name: 'Fruit' }) as HTMLInputElement;
const isOpen = () => field().getAttribute('aria-expanded') === 'true';
const optionLabels = () => screen.queryAllByRole('option').map((option) => option.textContent);
const toggle = () => screen.getByRole('button', { name: 'Toggle the dropdown list', hidden: true });

describeBehaviors(spec, {
    combobox: () => {
        render(<Stateful value="cherry" />);

        expect(field()).toHaveAttribute('aria-autocomplete', 'list');
        expect(isOpen()).toBe(false);
        expect(field()).toHaveValue('Cherry');
    },
    filters: async () => {
        const user = userEvent.setup();
        render(<Stateful />);

        await user.type(field(), 'ap');

        expect(isOpen()).toBe(true);
        // Starts with "ap" first, then contains it.
        expect(optionLabels()).toEqual(['Apple', 'Apricot', 'Grape', 'Grapefruit', 'Papaya', 'Pineapple']);
    },
    'no-results': async () => {
        const user = userEvent.setup();
        render(<Stateful />);

        await user.type(field(), 'zzz');

        expect(screen.getByRole('option', { name: 'No results found' })).toHaveAttribute('aria-disabled', 'true');
    },
    choose: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Stateful onChange={onChange} />);

        await user.type(field(), 'blu');
        // The list ignores the pointer until it has faded in (useFloating), so a click right after typing can land
        // before it takes clicks on a slow machine.
        await waitFor(() => expect(screen.getByRole('listbox')).toHaveStyle({ pointerEvents: 'auto' }));
        await user.click(screen.getByRole('option', { name: 'Blueberry' }));

        expect(onChange).toHaveBeenLastCalledWith('blueberry', expect.objectContaining({ label: 'Blueberry' }));
        expect(field()).toHaveValue('Blueberry');
        expect(isOpen()).toBe(false);

        await user.clear(field());
        await user.type(field(), 'pe');
        await user.keyboard('{ArrowDown}');
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Peach' }).id);
        await user.keyboard('{ArrowDown}{Enter}');

        expect(onChange).toHaveBeenLastCalledWith('pear', expect.objectContaining({ label: 'Pear' }));
        expect(field()).toHaveValue('Pear');
    },
    'enter-exact-match': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Stateful onChange={onChange} />);

        await user.type(field(), 'lime{Enter}');

        expect(onChange).toHaveBeenLastCalledWith('lime', expect.objectContaining({ label: 'Lime' }));
        expect(field()).toHaveValue('Lime');
    },
    'resets-on-leave': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Stateful onChange={onChange} value="plum" />);

        await user.clear(field());
        await user.type(field(), 'xyz');
        await user.keyboard('{Escape}');
        expect(field()).toHaveValue('Plum');
        expect(isOpen()).toBe(false);

        await user.clear(field());
        await user.type(field(), 'mango');
        await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
        expect(field()).toHaveValue('Plum');
        expect(onChange).not.toHaveBeenCalled();
    },
    toggle: async () => {
        const user = userEvent.setup();
        render(<Stateful value="kiwi" />);

        await user.click(toggle());
        expect(isOpen()).toBe(true);
        await waitFor(() => expect(optionLabels()).toHaveLength(FRUITS.length));
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Kiwi' }).id);
        expect(field()).toHaveFocus();

        await user.click(toggle());
        expect(isOpen()).toBe(false);
    },
    clear: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Stateful onChange={onChange} value="fig" />);

        await user.click(screen.getByRole('button', { name: 'Clear the select contents' }));

        expect(onChange).toHaveBeenLastCalledWith(undefined, undefined);
        expect(field()).toHaveValue('');
        expect(field()).toHaveFocus();
    },
    'form-value': () => {
        const { container } = render(<Stateful value="date" />);

        expect(container.querySelector('input[type="hidden"][name="fruit"]')).toHaveValue('date');
    },
    'disabled-readonly': async () => {
        const user = userEvent.setup();
        const { rerender } = render(<Stateful disabled />);

        await user.click(field());
        expect(isOpen()).toBe(false);

        rerender(<Stateful readOnly />);
        await user.click(field());
        await user.keyboard('{ArrowDown}');
        expect(isOpen()).toBe(false);
    },
    'axe-clean': async () => {
        await hasNoBasicA11yIssues(<Stateful />)();

        // Open, with an active option.
        const user = userEvent.setup();
        const { container } = render(<Stateful aria-label="Open fruit" />);
        await user.type(screen.getByRole('combobox', { name: 'Open fruit' }), 'b{ArrowDown}');
        await waitFor(() => expect(container.querySelector('[role="option"]')).not.toBeNull());
        expect(await axe(container)).toHaveNoViolations();
    },
});
