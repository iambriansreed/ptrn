/* cspell:disable */
import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { MenuLanguage } from './MenuLanguage';
import { presets } from './MenuLanguageExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { cleanup, render, screen, waitFor } from '-/rtl/util';

const many = presets[0].propState.languages;
const two = presets[1].propState.languages;
const button = () => screen.getByRole('button', { name: 'Languages' });

describeBehaviors(spec, {
    'two-languages': () => {
        const { rerender } = render(<MenuLanguage languages={two} />);

        const toggle = screen.getByRole('button', { name: 'Español' });
        expect(toggle).toHaveAttribute('lang', 'es');
        expect(toggle).not.toHaveAttribute('aria-haspopup');

        rerender(<MenuLanguage languages={[two[0], { ...two[1], href: '/es/' }]} />);
        const link = screen.getByRole('link', { name: 'Español' });
        expect(link).toHaveAttribute('href', '/es/');
        expect(link).toHaveAttribute('hreflang', 'es');
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    },
    'opens-menu': async () => {
        const user = userEvent.setup();
        render(<MenuLanguage languages={many} />);

        expect(button()).toHaveAttribute('aria-haspopup', 'menu');
        await user.click(button());

        const menu = await screen.findByRole('menu', { name: 'Languages' });
        expect(button()).toHaveAttribute('aria-controls', menu.id);
        expect(screen.getAllByRole('menuitemradio')).toHaveLength(many.length);
    },
    'lang-attributes': async () => {
        const user = userEvent.setup();
        render(<MenuLanguage languages={many} />);
        await user.click(button());
        await screen.findByRole('menu');

        expect(screen.getByText('Español').closest('[lang]')).toHaveAttribute('lang', 'es');
        expect(screen.getByText('العربية').closest('[lang]')).toHaveAttribute('lang', 'ar');
        expect(screen.getByText('Spanish').closest('[lang]')).toBeNull();
    },
    'current-checked': async () => {
        const user = userEvent.setup();
        render(<MenuLanguage languages={many} />);
        await user.click(button());
        await screen.findByRole('menu');

        const checked = screen
            .getAllByRole('menuitemradio')
            .filter((item) => item.getAttribute('aria-checked') === 'true');
        expect(checked).toHaveLength(1);
        expect(checked[0]).toHaveTextContent('English');
    },
    choose: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<MenuLanguage languages={many} onChange={onChange} />);

        await user.click(button());
        await user.click(await screen.findByRole('menuitemradio', { name: /Français/ }));

        expect(onChange).toHaveBeenCalledWith('fr', expect.objectContaining({ label: 'Français' }), expect.anything());
        await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
        expect(button()).toHaveFocus();
    },
    keyboard: async () => {
        const user = userEvent.setup();
        render(<MenuLanguage languages={many} />);

        button().focus();
        await user.keyboard('{ArrowDown}');
        await screen.findByRole('menu');
        const [first, second] = screen.getAllByRole('menuitemradio');
        await waitFor(() => expect(first).toHaveFocus());
        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(second).toHaveFocus());

        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
        expect(button()).toHaveFocus();
    },
    'too-few': () => {
        const { container } = render(<MenuLanguage languages={[two[0]]} />);

        expect(container).toBeEmptyDOMElement();
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<MenuLanguage {...preset.propState} />)();
            cleanup();
        }

        const user = userEvent.setup();
        render(<MenuLanguage languages={many} />);
        await user.click(button());
        expect(await axe(await screen.findByRole('menu'))).toHaveNoViolations();
    },
});
