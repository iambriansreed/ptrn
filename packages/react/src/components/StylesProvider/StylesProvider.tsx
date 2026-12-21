import '@ptrn/styles/tokens.css';
import '@ptrn/styles/themes/default-dark.css';
// Every theme also declares its values on :where(:root), so the default theme is imported after the others it loads
// with: with no data-uswds-theme on the page, the default theme's values are the ones that apply.
import '@ptrn/styles/themes/default.css';
import '-/styles/base.scss';
import { ReactElement, useContext } from 'react';
import { loadTheme } from './themeStyles';
import { useIsomorphicEffect } from '-/hooks/useIsomorphicEffect';
import { COLOR_THEMES, ColorTheme, UIContext } from '-/utils/uiContext';

export type StylesProviderProps = {
    /**
     * Themes to load now instead of when the app first switches to them: one that part of the page sets with its own
     * `data-uswds-theme`, or `all`. Inside UIProvider, its current theme is always loaded.
     */
    themes?: ColorTheme[] | 'all';
};

/**
 * Loads the design tokens, the U.S. Web Design System themes and the base styles.
 *
 * The `default` theme and its dark version load at once. Each other theme loads the first time UIProvider switches to
 * it, from a chunk of its own, so an app's bundle does not carry fourteen themes. A theme that part of the page sets
 * with its own `data-uswds-theme` goes in `themes`. Until a theme's stylesheet arrives, the page shows the default
 * theme's values; an app that starts on another theme can import that theme's stylesheet in its entry
 * (`@ptrn/react/styles/themes/<name>.css`) to have it from the first paint.
 *
 * It does not load the fonts: import `@ptrn/styles/fonts.css` once in the app's entry so the bundler ships the font
 * files, or link `@ptrn/styles/fonts.google.css` on a page without a bundler. Fonts injected at runtime cannot be
 * resolved by the browser.
 *
 * The page uses the `default` theme until a `data-uswds-theme` attribute picks another one. UIProvider sets that
 * attribute on `<html>` from its `theme`. The base styles for the page itself (font, background, text color, links)
 * apply to a `<body data-ptrn>`.
 *
 * @example
 *     import { StylesProvider } from '@ptrn/react/StylesProvider';
 *
 *     <StylesProvider />;
 *
 * @name StylesProvider
 * @phase Utility
 */
export function StylesProvider({ themes = [] }: StylesProviderProps): ReactElement | null {
    // Read without useUIContext, which throws outside UIProvider: rendered above it, StylesProvider still loads the
    // default themes and the ones in `themes`.
    const theme = useContext(UIContext)?.theme ?? 'default';
    const wanted = [theme, ...(themes === 'all' ? COLOR_THEMES : themes)];

    useIsomorphicEffect(() => {
        for (const name of new Set(wanted)) loadTheme(name);
    }, [wanted.join(' ')]);

    return null;
}
