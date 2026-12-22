import { ColorTheme } from '@ptrn/react/utils/uiContext';

/**
 * The themes the visual suite takes screenshots in.
 *
 * Only the USWDS kit's two themes and their dark versions have baselines. ptrn's color themes are `default` with other
 * color families at the same grades, so their screenshots would repeat `default` in other colors, a few hundred more
 * baselines for no new layout. Their contrast is still checked: the accessibility matrix runs axe in every theme.
 *
 * PTRN_THEME narrows a run to one theme, or to a comma-separated list.
 */
const SCREENSHOT_THEMES: ColorTheme[] = ['default', 'default-dark', 'project-theme', 'project-theme-dark'];
const requested = process.env.PTRN_THEME?.split(',').filter(Boolean);
const unknown = requested?.filter((theme) => !(SCREENSHOT_THEMES as string[]).includes(theme)) ?? [];

if (unknown.length) {
    throw new Error(
        `PTRN_THEME names ${unknown.join(', ')}, which has no baselines. Known: ${SCREENSHOT_THEMES.join(', ')}`,
    );
}

export const themes = requested ? SCREENSHOT_THEMES.filter((theme) => requested.includes(theme)) : SCREENSHOT_THEMES;
