import { AriaAttributes, createContext } from 'react';

/**
 * The themes in @ptrn/styles: the two from the USWDS kit (`default`, `project-theme`), ptrn's color themes, and a dark
 * version of each. UIProvider sets the current one as `data-uswds-theme` on `<html>`.
 */
export const COLOR_THEMES = [
    'default',
    'default-dark',
    'project-theme',
    'project-theme-dark',
    'forest',
    'forest-dark',
    'lagoon',
    'lagoon-dark',
    'plum',
    'plum-dark',
    'berry',
    'berry-dark',
    'clay',
    'clay-dark',
] as const;

export type ColorTheme = (typeof COLOR_THEMES)[number];

/** The light themes. Each has a dark version in COLOR_THEMES, named with a `-dark` suffix. */
export const LIGHT_THEMES = COLOR_THEMES.filter((theme) => !theme.endsWith('-dark')) as Exclude<
    ColorTheme,
    `${string}-dark`
>[];

export type LightTheme = (typeof LIGHT_THEMES)[number];

/** Whether a theme has a dark background. */
export const isDarkTheme = (theme: ColorTheme) => theme.endsWith('-dark');

/** The light theme a theme belongs to: `default-dark` belongs to `default`. */
export const lightThemeOf = (theme: ColorTheme): LightTheme => theme.replace(/-dark$/, '') as LightTheme;

/** The light or dark version of a theme, keeping its colors: `withDarkMode('default', true)` is `default-dark`. */
export const withDarkMode = (theme: ColorTheme, dark: boolean): ColorTheme =>
    dark ? `${lightThemeOf(theme)}-dark` : lightThemeOf(theme);

export type AriaLiveMessage = { message: string; live?: Exclude<AriaAttributes['aria-live'], 'off' | undefined> };

export type UIContextProps = {
    theme: ColorTheme;
    setTheme: (theme: ColorTheme) => void;
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
};

export const UIContext = createContext<UIContextProps | undefined>(undefined);
