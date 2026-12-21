/* eslint-disable react-hooks/exhaustive-deps */
import { useIsomorphicEffect } from '@ptrn/react/hooks/useIsomorphicEffect';
import { useUIContext } from '@ptrn/react/hooks/useUIContext';
import { COLOR_THEMES, ColorTheme, isDarkTheme } from '@ptrn/react/utils/uiContext';
import { PropsWithChildren, startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import store from 'store';
import { BUILD, VERSION } from 'src/meta';
import { GlobalState, globalStateContext, globalStateDefault } from 'src/utils/globalState';
import { hydration } from 'src/utils/useHydrating';
import { useStoreState } from 'src/utils/useStoreState';

declare global {
    interface Window {
        gtag?: (...args: any[]) => void;
    }
}

export function GlobalStateProvider({ children }: PropsWithChildren) {
    const storeKey = `ptrn-global-${VERSION}.${BUILD}`;
    const [globalState, setState] = useStoreState<GlobalState>(storeKey, globalStateDefault);

    const { theme, setTheme } = useUIContext();

    const location = useLocation();

    useEffect(() => {
        if (window.gtag) {
            window.gtag('event', 'page_view', {
                page_path: location.pathname + location.search,
                page_title: document.title,
            });
        }
    }, [location]);

    // The theme to restore: a ?theme= in the address, else the saved one. Read once, before any effect runs: the effect
    // below rewrites the address and saves the theme, and React runs effects twice in development. Read from the store
    // itself, since while a prerendered page hydrates globalState still holds the defaults.
    const [restoreTheme] = useState(() =>
        [
            // No address while the prerender renders the page on the server.
            new URLSearchParams(globalThis.location?.search).get('theme'),
            (store.get(storeKey) as GlobalState | undefined)?.theme,
        ].find((name): name is ColorTheme => COLOR_THEMES.includes(name as ColorTheme)),
    );

    // UIProvider starts on the default theme, so the effect below must not save the theme until the restored one has
    // reached it, or a reload would overwrite the saved theme with the default.
    const restoring = useRef(restoreTheme !== undefined);

    // Before the first paint (a layout effect), so the saved theme replaces the default one without a flash of it.
    useIsomorphicEffect(() => {
        if (!restoreTheme) return;
        // While a prerendered page hydrates, a plain update would reach the Suspense boundaries before they hydrate and
        // throw their server markup away. The inline script from .scripts/prerender.ts already put the theme on <html>.
        if (hydration.active) startTransition(() => setTheme(restoreTheme));
        else setTheme(restoreTheme);
    }, []);

    const { showTouchTarget } = globalState;

    useEffect(() => {
        document.querySelectorAll('link[data-syntax-theme]').forEach((link) => link.setAttribute('disabled', 'true'));
        document
            .querySelector(`link[data-syntax-theme="${isDarkTheme(theme) ? 'dark' : 'light'}"]`)
            ?.removeAttribute('disabled');

        if (restoring.current && theme !== restoreTheme) return;
        restoring.current = false;

        if (theme !== globalState.theme) setState((prev) => ({ ...prev, theme }));

        // A ?theme= in the address follows the theme menu, or a reload would bring the old theme back.
        const url = new URL(globalThis.location.href);
        if (url.searchParams.has('theme') && url.searchParams.get('theme') !== theme) {
            url.searchParams.set('theme', theme);
            globalThis.history.replaceState(globalThis.history.state, '', url);
        }
    }, [theme]);

    return (
        <globalStateContext.Provider
            value={useMemo(
                () => ({
                    theme,
                    showTouchTarget,
                    setTheme,
                    setShowTouchTarget: (show: boolean) => setState((prev) => ({ ...prev, showTouchTarget: show })),
                    resetGlobalState: () => {
                        store.clearAll();
                        setState(globalStateDefault);
                    },
                }),
                [showTouchTarget, theme],
            )}
        >
            {children}
        </globalStateContext.Provider>
    );
}
