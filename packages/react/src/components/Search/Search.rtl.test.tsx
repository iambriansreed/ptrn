import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Search, SearchProps } from './Search';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen, waitFor, within } from '-/rtl/util';

const ITEMS = [{ label: 'Apple pie' }, { label: 'Apple tart' }, { label: 'Banana split' }, { label: 'Cherry tart' }];

/** A Search that keeps what is typed, as an app would. */
function Stateful({ onChange, ...props }: Partial<SearchProps>) {
    const [value, setValue] = useState('');
    return (
        <Search
            aria-label="Desserts"
            items={ITEMS}
            name="dessert"
            onChange={(next, item) => {
                setValue(next ?? '');
                onChange?.(next, item);
            }}
            placeholder="Search"
            value={value}
            {...props}
        />
    );
}

const field = () => screen.getByRole('combobox', { name: 'Desserts' });
const isOpen = () => field().getAttribute('aria-expanded') === 'true';
const active = () => document.getElementById(field().getAttribute('aria-activedescendant') || '');
const visibleOptions = () =>
    screen.getAllByRole('option', { hidden: true }).filter((option) => !option.hasAttribute('aria-disabled'));

describe('Search (RTL)', () => {
    it('renders', () => {
        render(<Stateful />);

        expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    combobox: () => {
        render(<Stateful />);

        expect(field()).toHaveAttribute('aria-autocomplete', 'list');
        expect(field()).toHaveAttribute('aria-haspopup', 'listbox');
        expect(isOpen()).toBe(false);
        expect(field()).not.toHaveAttribute('aria-controls');
    },
    filters: async () => {
        const user = userEvent.setup();
        render(<Stateful />);

        await user.type(field(), 'tart');
        await waitFor(() => expect(isOpen()).toBe(true));
        const listbox = screen.getByRole('listbox', { name: 'Search results', hidden: true });
        expect(field()).toHaveAttribute('aria-controls', listbox.id);
        expect(visibleOptions().map((option) => option.textContent)).toEqual(['Apple tart', 'Cherry tart']);
        expect(active()).toHaveTextContent('Apple tart');
    },
    'text-editing': async () => {
        const user = userEvent.setup();
        render(<Stateful />);

        await user.type(field(), 'Cherry tart');
        expect(field()).toHaveValue('Cherry tart');
        await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}s');
        expect(field()).toHaveValue('Cherry start');
    },
    'arrow-keys': async () => {
        const user = userEvent.setup();
        render(<Stateful />);

        await user.type(field(), 'a');
        await waitFor(() => expect(active()).toHaveTextContent('Apple pie'));
        await user.keyboard('{ArrowDown}');
        expect(active()).toHaveTextContent('Apple tart');
        await user.keyboard('{ArrowUp}');
        expect(active()).toHaveTextContent('Apple pie');
    },
    choose: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Stateful onChange={onChange} />);

        await user.type(field(), 'cher');
        await waitFor(() => expect(active()).toHaveTextContent('Cherry tart'));
        await user.keyboard('{Enter}');
        expect(onChange).toHaveBeenLastCalledWith('Cherry tart', expect.objectContaining({ label: 'Cherry tart' }));
        expect(field()).toHaveValue('Cherry tart');
        expect(isOpen()).toBe(false);

        await user.type(field(), 'x');
        await user.clear(field());
        await user.type(field(), 'ban');
        await waitFor(() => expect(isOpen()).toBe(true));
        await user.click(screen.getByRole('option', { name: 'Banana split', hidden: true }));
        expect(onChange).toHaveBeenLastCalledWith('Banana split', expect.objectContaining({ label: 'Banana split' }));
        expect(isOpen()).toBe(false);
    },
    'escape-closes': async () => {
        const user = userEvent.setup();
        render(<Stateful />);

        await user.type(field(), 'a');
        await waitFor(() => expect(isOpen()).toBe(true));
        await user.keyboard('{Escape}');
        expect(isOpen()).toBe(false);
        expect(field()).toHaveFocus();

        await user.type(field(), 'p');
        await waitFor(() => expect(isOpen()).toBe(true));
    },
    'no-results': async () => {
        const user = userEvent.setup();
        const { unmount } = render(<Stateful noResultsMessage="Try another dessert" />);

        await user.type(field(), 'zzz');
        await waitFor(() => expect(isOpen()).toBe(true));
        const listbox = screen.getByRole('listbox', { hidden: true });
        expect(within(listbox).getByText('No results found')).toBeInTheDocument();
        expect(within(listbox).getByText('Try another dessert')).toBeInTheDocument();
        expect(active()).toHaveAttribute('aria-disabled', 'true');
        const live = document.querySelector('[data-ptrn-aria-live]');
        expect(live).toHaveTextContent('No results found');
        expect(live).toHaveAttribute('aria-live', 'assertive');
        unmount();

        // An empty list of items is still a list with nothing in it.
        const empty = render(<Stateful items={[]} />);
        await user.type(field(), 'pie');
        await waitFor(() => expect(isOpen()).toBe(true));
        expect(within(screen.getByRole('listbox', { hidden: true })).getByText('No results found')).toBeInTheDocument();
        empty.unmount();

        // Without items there is nothing to search through, so no list opens, even on ArrowDown, and nothing is
        // announced. The live region outlives the renders above, so it goes first.
        document.querySelectorAll('[data-ptrn-aria-live]').forEach((element) => element.remove());
        render(<Stateful items={undefined} />);
        await user.type(field(), 'pie');
        expect(field()).toHaveValue('pie');
        await user.keyboard('{ArrowDown}');
        expect(isOpen()).toBe(false);
        expect(field()).not.toHaveAttribute('aria-activedescendant');
        expect(screen.queryByText('No results found')).not.toBeInTheDocument();
    },
    landmark: () => {
        const { rerender } = render(<Stateful />);
        expect(screen.getByRole('search').tagName).toBe('DIV');

        rerender(<Stateful onSubmit={() => {}} />);
        expect(screen.getByRole('search').tagName).toBe('FORM');
        expect(within(screen.getByRole('search')).getByRole('combobox', { name: 'Desserts' })).toBeInTheDocument();
    },
    'submit-button': () => {
        const { rerender } = render(<Stateful />);
        const button = screen.getByRole('button', { name: 'Search' });
        expect(button).toHaveAttribute('type', 'submit');
        expect(button).toHaveTextContent('Search');

        rerender(<Stateful size="small" submitLabel="Find" />);
        expect(screen.getByRole('button', { name: 'Find' })).not.toHaveTextContent('Find');

        rerender(<Stateful hideSubmitButton />);
        expect(screen.queryByRole('button', { name: 'Search' })).not.toBeInTheDocument();
    },
    submit: async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<Stateful items={undefined} onSubmit={onSubmit} />);

        await user.type(field(), 'pie');
        await user.click(screen.getByRole('button', { name: 'Search' }));
        expect(onSubmit).toHaveBeenLastCalledWith('pie');

        await user.type(field(), 's{Enter}');
        expect(onSubmit).toHaveBeenLastCalledWith('pies');
    },
    'axe-clean': async () => {
        await hasNoBasicA11yIssues(<Stateful />)();

        const user = userEvent.setup();
        render(<Stateful />);
        await user.type(screen.getAllByRole('combobox')[0], 'a');
        await waitFor(() => expect(screen.getAllByRole('combobox')[0]).toHaveAttribute('aria-expanded', 'true'));
        await hasNoBasicA11yIssues(<Stateful />)();
    },
});
