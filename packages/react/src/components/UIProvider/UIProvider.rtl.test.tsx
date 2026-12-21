// The plain render: the one in rtl/util wraps everything in a UIProvider of its own, which would set the theme too.
import { act, render, screen } from '@testing-library/react';
import { UIProvider } from './UIProvider';
import { useUIContext } from '-/hooks/useUIContext';

/** Shows the theme from the context, with a button that switches it. */
function Probe() {
    const { theme, setTheme } = useUIContext();
    return (
        <button onClick={() => setTheme('lagoon')} type="button">
            {theme}
        </button>
    );
}

const htmlTheme = () => document.documentElement.dataset.uswdsTheme;

describe('UIProvider (RTL)', () => {
    afterEach(() => {
        delete document.documentElement.dataset.uswdsTheme;
    });

    it('starts on the default theme', () => {
        render(
            <UIProvider>
                <Probe />
            </UIProvider>,
        );

        expect(htmlTheme()).toBe('default');
        expect(screen.getByRole('button')).toHaveTextContent('default');
    });

    it('starts on defaultTheme, from the first render, and setTheme changes it after', () => {
        render(
            <UIProvider defaultTheme="forest-dark">
                <Probe />
            </UIProvider>,
        );

        expect(htmlTheme()).toBe('forest-dark');
        expect(screen.getByRole('button')).toHaveTextContent('forest-dark');

        act(() => screen.getByRole('button').click());
        expect(htmlTheme()).toBe('lagoon');
        expect(screen.getByRole('button')).toHaveTextContent('lagoon');
    });
});
