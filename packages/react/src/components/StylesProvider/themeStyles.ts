import { ColorTheme } from '-/utils/uiContext';

/** The themes StylesProvider loads up front: the default and its dark version, which follows the system setting. */
export type EagerTheme = 'default-dark' | 'default';

/**
 * Loads each other theme's stylesheet, the first time a page needs it. A bundler puts each in a chunk of its own, so an
 * app's bundle carries two themes instead of fourteen. Not part of the public API: StylesProvider calls these, and its
 * tests replace them.
 */
export const THEME_STYLES: Record<Exclude<ColorTheme, EagerTheme>, () => Promise<unknown>> = {
    'project-theme': () => import('@ptrn/styles/themes/project-theme.css'),
    'project-theme-dark': () => import('@ptrn/styles/themes/project-theme-dark.css'),
    forest: () => import('@ptrn/styles/themes/forest.css'),
    'forest-dark': () => import('@ptrn/styles/themes/forest-dark.css'),
    lagoon: () => import('@ptrn/styles/themes/lagoon.css'),
    'lagoon-dark': () => import('@ptrn/styles/themes/lagoon-dark.css'),
    plum: () => import('@ptrn/styles/themes/plum.css'),
    'plum-dark': () => import('@ptrn/styles/themes/plum-dark.css'),
    berry: () => import('@ptrn/styles/themes/berry.css'),
    'berry-dark': () => import('@ptrn/styles/themes/berry-dark.css'),
    clay: () => import('@ptrn/styles/themes/clay.css'),
    'clay-dark': () => import('@ptrn/styles/themes/clay-dark.css'),
};

/** Loads a theme's stylesheet unless StylesProvider already loaded it up front. */
export function loadTheme(theme: ColorTheme) {
    if (theme in THEME_STYLES) void THEME_STYLES[theme as keyof typeof THEME_STYLES]();
}
