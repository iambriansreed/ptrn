import { startTransition, useEffect, useMemo, useState, useSyncExternalStore, ReactNode } from 'react';
import { StylesProvider, StylesProviderProps } from '-/components/StylesProvider';
import { useDebounceState } from '-/hooks/useDebounceState';
import { useEventListener } from '-/hooks/useEventListener';
import { useIsomorphicEffect } from '-/hooks/useIsomorphicEffect';
import { UIContext, ColorTheme } from '-/utils/uiContext';

/** The device width a server render assumes: a desktop, the most common reader of a server-rendered page. */
const SERVER_DEVICE_WIDTH = 1280;

const subscribeNever = () => () => {};

export type UIProviderProps = {
    /**
     * The child elements that can use this context.
     *
     * @required
     */
    children: ReactNode;
    /**
     * The theme to start on, for example one the app saved from an earlier visit. Read on the first render only:
     * `setTheme` from `useUIContext` changes the theme after that.
     *
     * @default default
     */
    defaultTheme?: ColorTheme;
    /**
     * The options of the StylesProvider that UIProvider renders to load the design tokens, the themes and the base
     * styles, such as `{ themes: ['forest'] }`. `false` renders none, for an app that links the stylesheets itself (it
     * sets `data-ptrn-styles="external"` on `<html>` too) or renders its own StylesProvider. Left out, it renders one
     * with StylesProvider's defaults.
     */
    styles?: StylesProviderProps | false;
};

/**
 * UIProvider is a React context provider that manages the interface state.
 *
 * That state includes the theme, setTheme, the responsive state and live region messages.
 *
 * This provider should wrap the root of your application so that all components can use this context. It also renders a
 * StylesProvider, so the tokens, the themes and the base styles load with it (see `styles`). It does not load the
 * fonts: import `@ptrn/styles/fonts.css` (or `fonts.latin.css`) once in the app's entry.
 *
 * @example
 *     import { UIProvider } from '@ptrn/react/UIProvider';
 *     import '@ptrn/styles/fonts.css';
 *
 *     createRoot(document.getElementById('root')!).render(
 *         <UIProvider defaultTheme="default">
 *             <App />
 *         </UIProvider>,
 *     );
 *
 * @name UIProvider
 * @phase Utility
 */
export function UIProvider({ children, defaultTheme, styles }: UIProviderProps) {
    const [theme, setTheme] = useState<ColorTheme>(defaultTheme ?? 'default');
    // Keep track of device width to determine if we are in mobile, tablet, or desktop mode

    const [deviceWidth, setDeviceWidth] = useDebounceState(() => {
        return typeof window !== 'undefined' ? window.innerWidth : 0;
    }, 250);

    useEventListener('resize', () => setDeviceWidth(window.innerWidth));

    // True on the server and while React hydrates server-rendered markup, false in every other render. The server cannot
    // know the device width, so hydration uses the width the server assumed, and the real one takes over after, in a
    // transition: React finishes hydrating the Suspense boundaries below first, which a plain update would reach before
    // they hydrate and throw their server markup away.
    const serverRender = useSyncExternalStore(
        subscribeNever,
        () => false,
        () => true,
    );
    const [hydrated, setHydrated] = useState(!serverRender);
    useEffect(() => {
        if (!hydrated) startTransition(() => setHydrated(true));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const width = hydrated ? deviceWidth : SERVER_DEVICE_WIDTH;

    // Not while hydrating: <html> keeps the theme the server rendered, or the one a script in the page set before it
    // painted (a theme saved from an earlier visit), until hydration ends. Writing the starting theme here would flash it
    // before the app restores the saved one with setTheme.
    useIsomorphicEffect(() => {
        if (!hydrated) return;
        document.documentElement.dataset.uswdsTheme = theme;
        document.documentElement.style.setProperty(
            '--scrollbar-width',
            `${window.innerWidth - document.documentElement.clientWidth}px`,
        );
    }, [theme, hydrated]);

    const isMobile = width < 640;
    const isTablet = width > 640 && width < 1024;
    const isDesktop = width >= 1024;

    // A new value only when something in it changes: a resize within the same range, or the real width taking over from
    // the server's when both are desktop widths, leaves the components that read it alone. Re-rendering them right after
    // hydration would throw away the server markup of every Suspense boundary not yet hydrated below them.
    const value = useMemo(
        () => ({ theme, setTheme, isMobile, isTablet, isDesktop }),
        [theme, isMobile, isTablet, isDesktop],
    );

    return (
        <UIContext.Provider data-ptrn-utility="ui-provider" value={value}>
            {styles !== false && <StylesProvider {...styles} />}
            {children}
        </UIContext.Provider>
    );
}
