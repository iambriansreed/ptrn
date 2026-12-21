/* eslint-disable react/no-multi-comp */
import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { spec } from './spec';
import { InputPhone, InputPhoneProps } from '.';
import { Field } from '-/components/Field';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { fireEvent, render, screen, waitFor } from '-/rtl/util';
import { countryCodeData, countryCodes, SupportedCountryCode } from '-/utils/countryCodes';

const TestBed = () => (
    <InputPhone
        aria-label="Phone number input"
        international
        name="example-name"
        onChange={() => {}}
        value="2025550142"
    />
);

const renderWithCountry = (initialCountryCode: SupportedCountryCode) =>
    render(
        <InputPhone
            aria-label="Phone number input"
            initialCountryCode={initialCountryCode}
            international
            name="example-name"
            onChange={() => {}}
            value=""
        />,
    );

const Subject = (props: Partial<InputPhoneProps>) => (
    <InputPhone initialCountryCode="GB" international name="phone" onChange={() => {}} value="" {...props} />
);

/** Holds the value, so several digits can be typed into the controlled input. */
function Typed({ onChange, ...props }: Partial<InputPhoneProps>) {
    const [value, setValue] = useState<string | undefined>('');
    return (
        <Subject
            onChange={(next, country) => {
                onChange?.(next, country);
                setValue(next);
            }}
            value={value}
            {...props}
        />
    );
}

const input = () => screen.getByRole('textbox');
const countryButton = () => screen.getByRole('combobox');
const inputContainer = () =>
    document.querySelector('[data-ptrn-owner="input-phone"][data-ptrn="input"]') as HTMLElement;
const isOpen = () => countryButton().getAttribute('aria-expanded') === 'true';
// Role queries skip the floating list until it is positioned and are slow over 200+ options: plain DOM queries instead.
/** The index of a country in the open list. */
const listOptionsIndex = (country: string) => listOptions().indexOf(optionFor(country));
const listbox = () => document.querySelector('[role="listbox"]') as HTMLElement | null;
/** Every country's name, in the order the list shows them. */
const COUNTRY_NAMES = countryCodes.map((code) => `${countryCodeData[code]?.name}`).sort((a, b) => a.localeCompare(b));
const listOptions = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
const optionFor = (country: string) =>
    listOptions().find((item) => item.querySelector('[data-text]')?.textContent === country) as HTMLElement;
const activeOption = () => document.getElementById(countryButton().getAttribute('aria-activedescendant') || '');
const liveRegion = () => document.querySelector('[data-ptrn-aria-live]');
// The list is positioned a tick after it opens and refuses pointer events until then.
const openList = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(countryButton());
    await waitFor(() => expect(listbox()).toHaveStyle({ pointerEvents: 'auto' }));
};

/** The Flag inside an element, once it has loaded: Flag loads on first use, a moment after the field renders. */
const findFlag = (element: HTMLElement) =>
    waitFor(() => {
        const flag = element.querySelector('[data-ptrn="flag"]');
        if (!flag) throw new Error('The flag has not loaded.');
        return flag;
    });

describe('InputPhone (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<TestBed />));

    it('renders', () => {
        const { getAllByLabelText } = render(<TestBed />);

        expect(getAllByLabelText('Phone number input')[0]).toBeInTheDocument();
    });

    it('shows the Flag of the selected country and of each menu option by default', async () => {
        const { getByRole } = renderWithCountry('GB');

        const button = getByRole('combobox', { name: /^Country code/ });
        const selected = await findFlag(button);
        expect(selected).toHaveAttribute('data-flag', 'gb');
        expect(selected?.parentElement).toHaveAttribute('aria-hidden', 'true');

        fireEvent.click(button);

        await waitFor(() =>
            // The list renders only the rows around the United Kingdom, where it opens; Ukraine is one of them.
            expect(optionFor('Ukraine').querySelector('[data-ptrn="flag"]')).toHaveAttribute('data-flag', 'ua'),
        );
    });

    // The flag sprite has no flag for a few supported countries; the Flag would fall back to the sprite's first flag.
    it('leaves an empty space, not a wrong flag, for a country without one in the sprite', () => {
        const { getByRole } = renderWithCountry('CX');

        const button = getByRole('combobox', { name: /^Country code/ });
        expect(button.querySelector('[data-ptrn="flag"]')).toBeNull();
        expect(button.querySelector('[aria-hidden] > span')).toBeInTheDocument();
    });

    it('renders a hidden flag for the selected country and each menu option with renderFlag', () => {
        const { getByRole } = render(
            <InputPhone
                aria-label="Phone number input"
                initialCountryCode="GB"
                international
                name="example-name"
                onChange={() => {}}
                renderFlag={(code) => <i data-test-flag={code} />}
                value=""
            />,
        );

        const button = getByRole('combobox', { name: /^Country code/ });
        const selected = button.querySelector('[data-test-flag="GB"]');
        expect(selected).toBeInTheDocument();
        expect(selected?.parentElement).toHaveAttribute('aria-hidden', 'true');

        fireEvent.click(button);

        // plain DOM queries: the floating menu has no layout in jsdom, so role queries skip it (and are slow on 200+ items)
        const options = Array.from(document.querySelectorAll('[role="option"]'));
        // Only the rows around the chosen country are rendered.
        expect(options.length).toBeGreaterThan(0);
        expect(options.length).toBeLessThan(countryCodes.length);
        options.forEach((option) => expect(option.querySelector('[data-test-flag]')).toBeInTheDocument());
    });
});

describeBehaviors(spec, {
    'renders-input': () => {
        render(<Subject required value="(202) 555-0142" />);

        expect(input()).toHaveValue('(202) 555-0142');
        expect(input()).toHaveAttribute('name', 'phone');
        expect(input()).toBeRequired();
        expect(document.querySelector('[data-ptrn="input-phone"]')).toContainElement(input());
    },
    autocomplete: () => {
        // The country code is its own control, so the field holds the national number.
        const { rerender } = render(<Subject />);
        expect(input()).toHaveAttribute('autocomplete', 'tel-national');

        rerender(<Subject autoComplete="off" />);
        expect(input()).toHaveAttribute('autocomplete', 'off');
    },
    'country-button': () => {
        const { unmount } = render(<Subject />);
        // The name says which country is chosen; the button shows only the flag and calling code.
        expect(countryButton()).toHaveAccessibleName('Country code, United Kingdom +44');
        expect(countryButton()).toHaveAttribute('aria-haspopup', 'listbox');
        expect(countryButton()).toHaveAttribute('aria-expanded', 'false');
        expect(countryButton()).not.toHaveAttribute('aria-controls');
        expect(countryButton()).toHaveTextContent('+44');
        expect(screen.getByText('+44')).toHaveAttribute('aria-hidden', 'true');
        expect(listbox()).toBeNull();

        unmount();
        render(<Subject initialCountryCode="FR" />);
        expect(countryButton()).toHaveTextContent('+33');
    },
    'opens-on-click': async () => {
        const user = userEvent.setup();
        render(<Subject />);

        await user.click(countryButton());
        expect(isOpen()).toBe(true);
        expect(countryButton()).toHaveFocus();
        const list = listbox() as HTMLElement;
        await waitFor(() => expect(list).not.toHaveStyle({ display: 'none' }));
        expect(countryButton()).toHaveAttribute('aria-controls', list.id);
        expect(countryButton()).toHaveAttribute('aria-owns', list.id);
        expect(list).toHaveAccessibleName('Select country code');
        // It opens on the chosen country, and lists the countries by name rather than by code.
        expect(activeOption()).toBe(optionFor('United Kingdom'));
        expect(optionFor('United Kingdom')).toHaveAttribute('data-active');
        // Only the rows around it are in the page, each placed in the whole list by aria-setsize and aria-posinset.
        const rendered = listOptions();
        expect(rendered.length).toBeLessThan(30);
        const first = Number(rendered[0].getAttribute('aria-posinset'));
        rendered.forEach((item, index) => {
            expect(item).toHaveAttribute('aria-setsize', String(countryCodes.length));
            expect(item).toHaveAttribute('aria-posinset', String(first + index));
        });
        const names = rendered.map((item) => item.querySelector('[data-text]')?.textContent ?? '');
        expect(names).toEqual(COUNTRY_NAMES.slice(first - 1, first - 1 + rendered.length));
        expect(optionFor('United Kingdom')).toHaveAttribute(
            'aria-posinset',
            String(COUNTRY_NAMES.indexOf('United Kingdom') + 1),
        );
        const selected = listOptions().filter((item) => item.getAttribute('aria-selected') === 'true');
        expect(selected).toEqual([optionFor('United Kingdom')]);
        expect(optionFor('United Kingdom')).toHaveTextContent('(+44)');
        // Scrolling to the top renders the rows there.
        list.scrollTop = 0;
        fireEvent.scroll(list);
        await waitFor(() => expect(listOptions()[0]).toHaveAttribute('aria-posinset', '1'));
        expect(listOptions()[0].querySelector('[data-text]')).toHaveTextContent('Afghanistan');
    },
    'choose-country': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await openList(user);
        await user.click(optionFor('Ukraine'));
        expect(isOpen()).toBe(false);
        expect(listbox()).toBeNull();
        expect(countryButton()).toHaveTextContent('+380');
        expect(liveRegion()).toHaveTextContent('Selected country code Ukraine');
        expect(liveRegion()).toHaveAttribute('aria-live', 'polite');
        expect(input()).toHaveFocus();
        // The country alone does not call onChange; it travels with the next value.
        expect(onChange).not.toHaveBeenCalled();
        await user.keyboard('6');
        expect(onChange).toHaveBeenCalledWith('6', 'UA');
    },
    keyboard: async () => {
        const user = userEvent.setup();
        render(<Subject />);

        await user.tab();
        expect(countryButton()).toHaveFocus();
        await user.keyboard('{Enter}');
        expect(isOpen()).toBe(true);
        expect(activeOption()).toBe(optionFor('United Kingdom'));
        await user.keyboard('{Escape}');
        expect(isOpen()).toBe(false);
        expect(countryButton()).toHaveFocus();

        await user.keyboard(' ');
        expect(isOpen()).toBe(true);
        await user.keyboard('{Escape}');
        expect(isOpen()).toBe(false);

        await user.keyboard('{ArrowDown}');
        expect(isOpen()).toBe(true);
        const uk = listOptionsIndex('United Kingdom');
        expect(activeOption()).toBe(listOptions()[uk]);
        await user.keyboard('{ArrowDown}');
        expect(activeOption()).toBe(listOptions()[uk + 1]);
        await user.keyboard('{ArrowUp}{ArrowUp}');
        expect(activeOption()).toBe(listOptions()[uk - 1]);

        // Letters jump to the first country whose name starts with them; the same letter again steps on.
        await user.keyboard('m');
        expect(activeOption()?.textContent).toMatch(/^Macao|^Macau|^M/);
        const firstM = activeOption();
        await user.keyboard('m');
        expect(activeOption()).not.toBe(firstM);
        expect(activeOption()?.textContent).toMatch(/^M/);

        // Wraps from the first country to the last. A pause first, or "a" would extend the search to "ma".
        await new Promise((resolve) => setTimeout(resolve, 600));
        await user.keyboard('a');
        expect(activeOption()).toBe(listOptions()[0]);
        await user.keyboard('{ArrowUp}');
        expect(activeOption()).toBe(listOptions()[listOptions().length - 1]);
        await user.keyboard('{Enter}');
        expect(isOpen()).toBe(false);
        expect(input()).toHaveFocus();
    },
    'outside-click-closes': async () => {
        const user = userEvent.setup();
        render(
            <>
                <Subject />
                <p>Outside</p>
            </>,
        );

        await user.click(countryButton());
        expect(isOpen()).toBe(true);
        fireEvent.mouseDown(screen.getByText('Outside'));
        await waitFor(() => expect(isOpen()).toBe(false));
    },
    'formats-as-typed': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const { unmount } = render(<Typed initialCountryCode="US" onChange={onChange} />);

        await user.type(input(), '2025550142');
        expect(input()).toHaveValue('(202) 555-0142');
        expect(onChange.mock.calls.slice(0, 4)).toEqual([
            ['2', 'US'],
            ['20', 'US'],
            ['(202)', 'US'],
            ['(202) 5', 'US'],
        ]);
        expect(onChange).toHaveBeenLastCalledWith('(202) 555-0142', 'US');

        unmount();
        onChange.mockClear();
        render(<Typed disableFormatting initialCountryCode="US" onChange={onChange} />);
        await user.type(input(), '2025550142');
        expect(input()).toHaveValue('2025550142');
        expect(onChange).toHaveBeenLastCalledWith('2025550142', 'US');
    },
    'digits-only': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.type(input(), 'ab');
        expect(onChange).not.toHaveBeenCalled();
        await user.type(input(), '7');
        expect(onChange).toHaveBeenCalledWith('7', 'GB');
    },
    'phone-keypad': () => {
        render(<Subject />);

        expect(input()).toHaveAttribute('inputmode', 'tel');
        expect(Array.from(document.querySelectorAll('[inputmode]'))).toEqual([input()]);
    },
    shortcuts: async () => {
        const user = userEvent.setup();
        render(<Subject />);

        await user.click(input());
        await user.keyboard('a');
        expect(input()).toHaveValue('');

        // Ctrl+V and Cmd+V reach the browser's paste instead of being filtered out as the letter v.
        for (const modifier of ['Control', 'Meta']) {
            const keydown = new KeyboardEvent('keydown', {
                key: 'v',
                ctrlKey: modifier === 'Control',
                metaKey: modifier === 'Meta',
                bubbles: true,
                cancelable: true,
            });
            input().dispatchEvent(keydown);
            expect(keydown.defaultPrevented).toBe(false);
        }
    },
    'clear-button': async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const clear = () => screen.getByRole('button', { name: 'Clear' });
        const { rerender } = render(<Subject onChange={onChange} />);
        expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();

        rerender(<Subject onChange={onChange} value="07700 900123" />);
        await user.click(clear());
        expect(onChange).toHaveBeenCalledWith('', 'GB');
        expect(input()).toHaveFocus();

        // Tab leaves the field rather than stopping on the clear button.
        expect(clear()).toHaveAttribute('tabindex', '-1');
    },
    states: () => {
        const { rerender } = render(<Subject disabled />);
        expect(input()).toBeDisabled();
        expect(countryButton()).toBeDisabled();
        expect(countryButton()).toHaveAttribute('aria-disabled', 'true');
        expect(inputContainer()).toHaveAttribute('data-disabled');
        fireEvent.click(countryButton());
        expect(isOpen()).toBe(false);

        rerender(<Subject readOnly />);
        expect(input()).toHaveAttribute('readonly');
        expect(countryButton()).toBeDisabled();
        expect(countryButton()).toHaveAttribute('aria-readonly', 'true');
        expect(inputContainer()).toHaveAttribute('data-readonly');

        rerender(<Subject invalid size="small" />);
        expect(input()).toHaveAttribute('aria-invalid', 'true');
        expect(inputContainer()).toHaveAttribute('data-invalid');
        expect(inputContainer()).toHaveAttribute('data-size', 'small');
    },
    labelled: () => {
        const { rerender } = render(<Subject />);
        expect(input()).toHaveAccessibleName('Phone number input');

        rerender(<Subject aria-label="Mobile number" />);
        expect(input()).toHaveAccessibleName('Mobile number');

        rerender(<Subject aria-describedby="phone-help" aria-errormessage="phone-error" />);
        expect(input()).toHaveAttribute('aria-describedby', 'phone-help');
        expect(input()).toHaveAttribute('aria-errormessage', 'phone-error');

        // The default aria-label used to win over the Field label, so the visible label did not name the input.
        rerender(
            <Field controlId="phone" label="Work phone">
                <Subject id="phone" />
            </Field>,
        );
        expect(input()).toHaveAccessibleName('Work phone');
    },
    'render-flag': async () => {
        const user = userEvent.setup();
        const { unmount } = render(<Subject />);
        const defaultFlag = await findFlag(countryButton());
        expect(defaultFlag).toHaveAttribute('data-flag', 'gb');
        expect(defaultFlag?.parentElement).toHaveAttribute('aria-hidden', 'true');

        unmount();
        const custom = render(<Subject renderFlag={(code) => <i data-test-flag={code} />} />);
        const flag = countryButton().querySelector('[data-test-flag="GB"]');
        expect(flag).toBeInTheDocument();
        expect(flag?.parentElement).toHaveAttribute('aria-hidden', 'true');

        await user.click(countryButton());
        const optionFlag = optionFor('Ukraine').querySelector('[data-test-flag="UA"]');
        expect(optionFlag).toBeInTheDocument();
        expect(optionFlag?.parentElement).toHaveAttribute('aria-hidden', 'true');
        expect(document.querySelector('[data-ptrn="flag"]')).toBeNull();

        custom.unmount();
        render(<Subject renderFlag={false} />);
        expect(countryButton().querySelector('[aria-hidden] > [data-ptrn="flag"]')).toBeNull();
        expect(countryButton()).toHaveTextContent('+44');
        await user.click(countryButton());
        expect(optionFor('Ukraine').querySelector('[data-ptrn="flag"]')).toBeNull();
    },
    international: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const national = render(<Typed international={false} onChange={onChange} />);

        // Without it: a national number of initialCountryCode, no country button, no flags and no "+".
        expect(screen.queryByRole('combobox')).toBeNull();
        expect(document.querySelector('[data-ptrn="flag"]')).toBeNull();
        await user.type(input(), '+02079460958');
        expect(input()).toHaveValue('020 7946 0958');
        expect(onChange).toHaveBeenLastCalledWith('020 7946 0958', 'GB');

        national.unmount();
        onChange.mockClear();
        render(<Typed initialCountryCode="US" onChange={onChange} />);
        expect(countryButton()).toHaveTextContent('+1');

        await user.type(input(), '+442079460958');
        expect(input()).toHaveValue('+44 20 7946 0958');
        expect(onChange).toHaveBeenLastCalledWith('+44 20 7946 0958', 'GB');
        expect(countryButton()).toHaveTextContent('+44');
        expect(countryButton().querySelector('[data-ptrn="flag"]')).toHaveAttribute('data-flag', 'gb');
    },
    'axe-clean': async () => {
        // The open list first, while the document holds a single combobox.
        const user = userEvent.setup();
        const { container } = render(<Subject />);
        await openList(user);
        const { axe } = await import('jest-axe');
        expect(await axe(container)).toHaveNoViolations();

        await hasNoBasicA11yIssues(
            <Field controlId="phone" helperText="Include the area code." label="Phone number">
                <InputPhone
                    aria-describedby="phone-description"
                    aria-label="Phone number"
                    id="phone"
                    initialCountryCode="US"
                    international
                    name="phone"
                    onChange={() => {}}
                    value="(202) 555-0142"
                />
            </Field>,
        )();
    },
});
