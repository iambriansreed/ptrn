import { LightTheme } from '@ptrn/react/utils/uiContext';

/** The names the site gives the light themes: the theme menu in the header and the theme list on the home page. */
export const THEME_LABELS: Record<LightTheme, string> = {
    default: 'Default',
    'project-theme': 'Project',
    forest: 'Forest',
    lagoon: 'Lagoon',
    plum: 'Plum',
    berry: 'Berry',
    clay: 'Clay',
};

/**
 * The light themes' stylesheets, for theme swatches: the theme list on the home page and the theme menu in the header.
 * The site loads a theme only once it is picked (StylesProvider), so without these every swatch would show the default
 * theme's colors. Each sets its tokens on `[data-uswds-theme="name"]`, which is what a swatch carries; the page itself
 * keeps the theme on `<html>`. The default theme is always loaded.
 */
const SWATCH_STYLES = [
    () => import('@ptrn/styles/themes/project-theme.css'),
    () => import('@ptrn/styles/themes/forest.css'),
    () => import('@ptrn/styles/themes/lagoon.css'),
    () => import('@ptrn/styles/themes/plum.css'),
    () => import('@ptrn/styles/themes/berry.css'),
    () => import('@ptrn/styles/themes/clay.css'),
];

let swatchStylesLoaded = false;

/**
 * Loads the swatch stylesheets, once. Call it when a swatch is about to show, so a visit that never sees one skips
 * them.
 */
export function loadSwatchStyles() {
    if (swatchStylesLoaded) return;
    swatchStylesLoaded = true;
    SWATCH_STYLES.forEach((load) => void load());
}
