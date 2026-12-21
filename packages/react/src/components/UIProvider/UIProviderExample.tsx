import { UIProviderProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<UIProviderProps>[] = [];

export const UIProviderExample: ComponentExample<UIProviderProps> = {
    defaultState: {},
    disableProps: [],
    // The usage wraps an app's root, which can't run inside the docs page.
    hideUsage: true,
    presets,
    sections: [
        {
            title: 'Starting theme',
            content: ({ Syntax }) => (
                <div style={{}}>
                    <Syntax
                        code={`// Start on the theme the user chose on an earlier visit. setTheme changes it after.
import { ReactNode } from 'react';
import { UIProvider } from '@ptrn/react/UIProvider';
import { COLOR_THEMES, ColorTheme } from '@ptrn/react/utils/uiContext';

const saved = localStorage.getItem('theme') as ColorTheme | null;

export function App({ children }: { children: ReactNode }) {
    return (
        <UIProvider defaultTheme={saved && COLOR_THEMES.includes(saved) ? saved : 'default'}>
            {children}
        </UIProvider>
    );
}`}
                        language="typescript"
                    />
                </div>
            ),
        },
        {
            title: 'Theme switching',
            content: ({ Syntax }) => (
                <div style={{}}>
                    <Syntax
                        code={`// A theme menu and a dark mode button. Every theme has a dark version, so the button keeps the colors.
import { Button } from '@ptrn/react/Button';
import { useUIContext } from '@ptrn/react/hooks/useUIContext';
import { Select } from '@ptrn/react/Select';
import { LIGHT_THEMES, LightTheme, isDarkTheme, lightThemeOf, withDarkMode } from '@ptrn/react/utils/uiContext';

const THEME_OPTIONS = LIGHT_THEMES.map((name) => ({ id: name, label: name, value: name }));

export function ThemeSwitcher() {
    const { theme, setTheme } = useUIContext();
    const dark = isDarkTheme(theme);

    return (
        <div style={{ display: 'flex', gap: 8 }}>
            <Select
                aria-label="Theme"
                onChange={(value) => setTheme(withDarkMode(value as LightTheme, dark))}
                options={THEME_OPTIONS}
                value={lightThemeOf(theme)}
            />
            <Button
                label={dark ? 'Light mode' : 'Dark mode'}
                onClick={() => setTheme(withDarkMode(theme, !dark))}
                variant="secondary"
            />
        </div>
    );
}`}
                        language="typescript"
                    />
                </div>
            ),
        },
        {
            title: 'Responsive helpers',
            content: ({ Syntax }) => (
                <div style={{}}>
                    <Syntax
                        code={`// Example usage of isMobile, isTablet, and isDesktop
import { useUIContext } from '@ptrn/react/hooks/useUIContext';

export function ResponsiveComponent() {
    const {isMobile, isTablet, isDesktop} = useUIContext();

    return (
        <div>
            {isMobile && <p>This is a mobile device.</p>}
            {isTablet && <p>This is a tablet device.</p>}
            {isDesktop && <p>This is a desktop device.</p>}
        </div>
    );
}`}
                        language="typescript"
                    />
                </div>
            ),
        },
    ],
    variants: {},
};
