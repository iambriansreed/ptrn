import { SvgMenu } from '@ptrn/icons/Menu';
import { SvgSearch } from '@ptrn/icons/Search';
import { Button } from '@ptrn/react/Button';
import { Dialog } from '@ptrn/react/Dialog';
import { Link } from '@ptrn/react/Link/Link';
import { Select } from '@ptrn/react/Select';
import { useUIContext } from '@ptrn/react/hooks/useUIContext';
import { LIGHT_THEMES, LightTheme, isDarkTheme, lightThemeOf, withDarkMode } from '@ptrn/react/utils/uiContext';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NavSide } from 'components/NavSide';
import { SearchModal } from 'components/SearchModal';
import { ThemeModeIcon } from 'components/ThemeModeIcon';
import { MODE, UI_HASH, BUILD } from 'src/meta';
import { useGlobalState } from 'src/utils/globalState';
import { THEME_LABELS, loadSwatchStyles } from 'src/utils/themes';
import useHotkeys from 'src/utils/useHotkeys';
import { useRouteMeta } from 'src/utils/useRouteMeta';

/** The path the last render was on, to tell a page change from the first load. */
let lastPath: string | null = null;

/** How long a heading stays marked after an in-page jump lands on it; the mark's fade in motion.scss ends before this. */
const ARRIVED_MS = 2300;

export function Nav() {
    const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
    const [navModalOpen, setNavModalOpen] = useState<boolean>(false);
    const { theme, setTheme } = useGlobalState();

    const { isDesktop } = useUIContext();

    useHotkeys('meta+k', () => setSearchModalOpen(true));

    const location = useLocation();

    // A new page starts at its top, for the eyes and for the keyboard: after a link to another page, focus moves to the
    // main area, so the next Tab goes into the new page and a screen reader starts reading there instead of staying on
    // the link that was followed. The first render is the browser's own page load, which needs neither; the path is
    // kept outside the component so a remount of the bar does not count as a page change.
    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: 'instant',
        });

        const previousPath = lastPath;
        lastPath = location.pathname;
        if (previousPath === null || previousPath === location.pathname) return;
        // A link to a heading on another page: the heading takes focus (below), not the main area.
        if (window.location.hash) return;
        document.querySelector<HTMLElement>('[data-main]')?.focus({ preventScroll: true });
    }, [location.pathname]);

    // The page the last hash jump happened on. A jump within that page glides and marks the heading it lands on
    // (motion.scss); arriving from another page, or loading with a hash, goes straight there.
    const hashPath = useRef<string | null>(null);

    useEffect(() => {
        const samePage = hashPath.current === location.pathname;
        hashPath.current = location.pathname;

        // By id rather than as a selector: heading ids can start with a digit, which a selector cannot.
        const element = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (!element) return;

        const glide = samePage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
            top: element.getBoundingClientRect()?.top + window.scrollY - 100,
            behavior: glide ? 'smooth' : 'instant',
        });
        // The router follows links to a heading without the browser's own jump, which is what moves the keyboard's
        // place in the page. Focus the target so the next Tab continues from it, as with a plain anchor link.
        if (element.matches('[data-main] *') && element !== document.activeElement) {
            if (!element.hasAttribute('tabindex')) element.tabIndex = -1;
            element.focus({ preventScroll: true });
        }

        if (!samePage) return;
        element.dataset.navArrived = 'true';
        const arrived = window.setTimeout(() => delete element.dataset.navArrived, ARRIVED_MS);
        return () => {
            window.clearTimeout(arrived);
            delete element.dataset.navArrived;
        };
    }, [location.hash, location.pathname]);

    const routeMeta = useRouteMeta();

    // Which build this is, next to the site name: a local checkout, the dev server or a test build. Production shows none.
    const stage = BUILD === 'local' ? 'LOCAL' : { development: 'DEV', test: 'TEST', production: '' }[MODE];
    const build = stage && `${stage}${UI_HASH ? ` (${UI_HASH})` : ''}`;

    const hideSideNav = useMemo(() => !isDesktop || routeMeta?.hideSideNav, [routeMeta?.hideSideNav, isDesktop]);

    return (
        <>
            <header data-body-width data-navbar>
                <span data-backdrop />
                <div data-header>
                    {hideSideNav && (
                        <Button
                            data-menu-button
                            icon={<SvgMenu />}
                            iconOnly
                            label="Menu"
                            onClick={() => setNavModalOpen(true)}
                            size="large"
                            style={{ padding: 0 }}
                            variant="tertiary"
                        />
                    )}
                    <div data-identity>
                        <div data-brand>
                            <Link data-name href="/" label="ptrn" variant="subtle" />
                        </div>
                    </div>
                    {build && <span data-build>{build}</span>}
                </div>
                <div data-navbar-right="">
                    <Select
                        aria-label="Theme"
                        data-theme-menu
                        // The control shows only the current theme's swatch, so the menu sets its own width: room
                        // for the chips in rows of two (root.scss).
                        menuWidth="15rem"
                        name="theme"
                        onChange={(next) => {
                            if (next) setTheme(withDarkMode(next as LightTheme, isDarkTheme(theme)));
                        }}
                        // The swatches need each theme's stylesheet, so load them before the menu can open.
                        onFocus={loadSwatchStyles}
                        onPointerEnter={loadSwatchStyles}
                        // Each option leads with the theme's paint chip, as on the home page. The chip is decorative:
                        // Select names each option by its label alone.
                        options={LIGHT_THEMES.map((name) => ({
                            label: THEME_LABELS[name],
                            leading: <span aria-hidden data-swatch data-uswds-theme={name} />,
                            value: name,
                        }))}
                        size="medium"
                        value={lightThemeOf(theme)}
                    />
                    <Button
                        icon={<ThemeModeIcon dark={isDarkTheme(theme)} />}
                        iconOnly
                        label={`Switch to ${isDarkTheme(theme) ? 'light' : 'dark'} mode`}
                        onClick={() => setTheme(withDarkMode(theme, !isDarkTheme(theme)))}
                        variant="secondary"
                    />
                    <Button
                        data-search-button={true}
                        label="Search... ⌘K"
                        // The button keeps focus while the dialog is open, so the dialog can return focus to it on close.
                        onClick={() => setSearchModalOpen(true)}
                        variant="secondary"
                    >
                        <SvgSearch />
                        <span data-search-text>Search... ⌘K</span>
                    </Button>
                    <SearchModal onClose={() => setSearchModalOpen(false)} open={searchModalOpen} />
                </div>
            </header>
            {hideSideNav ? (
                <Dialog
                    aria-label="Navigation"
                    onClose={() => setNavModalOpen(false)}
                    open={navModalOpen}
                    placement="left"
                >
                    <NavSide />
                </Dialog>
            ) : (
                <NavSide />
            )}
        </>
    );
}
