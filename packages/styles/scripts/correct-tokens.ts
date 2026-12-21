/**
 * Sets the token values ptrn corrects over the Figma export, where the U.S. Web Design System Design Kit has a value
 * that breaks a component. The Figma file is not edited: each correction is applied again after every import, and the
 * manifest lists them under `source.corrected`, so the tokens stay traceable to one version of the file and to what
 * ptrn changed in it.
 *
 * `npm run build` runs this first (`--correct-tokens`), before the color and dark themes are derived, so a derived
 * theme starts from the corrected values. Each correction names the value the export has. When the kit changes that
 * token to anything else, the build stops instead of overwriting it: check the kit's new value, then update or remove
 * the correction here.
 */
/* eslint-disable no-console */
import fs from 'node:fs';
import path from 'node:path';

export type Correction = {
    /** The theme mode whose token file has the value. */
    mode: string;
    /** The token, by its custom property name. */
    css: string;
    /** The value the Figma export has. */
    figma: string;
    /** The value ptrn uses instead. */
    value: string;
};

type Leaf = { $value: unknown; $extensions?: { ptrn?: { css?: string } }; [key: string]: unknown };
type Group = { [key: string]: Group | Leaf };
type Manifest = {
    source: { derived?: string; corrected?: string; [key: string]: unknown };
    collections: { theme?: boolean; files?: Record<string, string>; [key: string]: unknown }[];
};

const SCRIPT = 'scripts/correct-tokens.ts';

// The kit sets the dark end of project-theme's disabled ladder to transparent white, which disappears on its light
// page: a disabled Button label or menu item could not be read. These continue the scale the lighter tones start (black
// at 10, 20, 40 and 50 percent) at 70, 80 and 90, as `default` does with its grays. The dark rule then turns them into
// transparent white for project-theme-dark.
export const TOKEN_CORRECTIONS: Correction[] = [
    {
        mode: 'project-theme',
        css: '--theme-color-disabled-dark',
        figma: '{color.usa.color.white-transparent.30}',
        value: '{color.usa.color.black-transparent.70}',
    },
    {
        mode: 'project-theme',
        css: '--theme-color-disabled-darker',
        figma: '{color.usa.color.white-transparent.20}',
        value: '{color.usa.color.black-transparent.80}',
    },
    {
        mode: 'project-theme',
        css: '--theme-color-disabled-darkest',
        figma: '{color.usa.color.white-transparent.10}',
        value: '{color.usa.color.black-transparent.90}',
    },
    // The kit colors a visited link violet in every theme, so it ignores the theme that colors every other link state.
    // Visited takes the primary tone two grades past the link's instead: grade 80 against the grade 60 link (default's
    // medium, project-theme's dark). The color themes alias it through primary, and the dark rule mirrors that tone to
    // grade 10 or 5, still apart from the grade 30 link and past 4.5:1 on the dark page.
    {
        mode: 'default',
        css: '--component-link-visited-color',
        figma: '{color.usa.color.violet.70v}',
        value: '{uswds-theme.theme.color.primary.darker}',
    },
    {
        mode: 'project-theme',
        css: '--component-link-visited-color',
        figma: '{color.usa.color.violet.70v}',
        value: '{uswds-theme.theme.color.primary.darkest}',
    },
    // Tag and Avatar set a family's darker tone on its lighter one. The kit's warning darker is gold-50v, only 4.1:1 on
    // its yellow-5 lighter, under the 4.5:1 that small text needs. gold-60v gives 5.7:1. The color themes take default's
    // warning ladder, and the dark rule mirrors it to the lighter end, so the dark themes pass too.
    {
        mode: 'default',
        css: '--theme-color-warning-darker',
        figma: '{general.usa.color.gold.50v}',
        value: '{color.usa.color.gold.60v}',
    },
];

const isLeaf = (node: Group | Leaf): node is Leaf => '$value' in node;

function findToken(group: Group, css: string): Leaf | undefined {
    for (const node of Object.values(group)) {
        if (!node || typeof node !== 'object') continue;
        const found = isLeaf(node) ? (node.$extensions?.ptrn?.css === css ? node : undefined) : findToken(node, css);
        if (found) return found;
    }
    return undefined;
}

const writeJson = (file: string, data: unknown) => {
    const next = `${JSON.stringify(data, null, 4)}\n`;
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === next) return false;
    fs.writeFileSync(file, next);
    return true;
};

/**
 * Applies every correction to the theme token files and records them in the manifest. Every correction is checked
 * before anything is written, so a refused one leaves tokens/ as it was. Returns the notes it recorded.
 */
export function correctTokens(
    tokensDir: string,
    corrections: Correction[] = TOKEN_CORRECTIONS,
    log: (line: string) => void = console.log,
): string[] {
    const manifestPath = path.join(tokensDir, 'manifest.json');
    const manifest: Manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const files = manifest.collections.find((item) => item.theme)?.files ?? {};

    const themes = new Map<string, Group>();
    const notes: string[] = [];
    for (const { mode, css, figma, value } of corrections) {
        const file = files[mode];
        if (!file) throw new Error(`${SCRIPT}: the export has no ${mode} theme for ${css}`);
        if (!themes.has(file)) themes.set(file, JSON.parse(fs.readFileSync(path.join(tokensDir, file), 'utf8')));
        const token = findToken(themes.get(file)!, css);
        if (!token) throw new Error(`${SCRIPT}: ${file} has no ${css}`);
        if (token.$value !== figma && token.$value !== value) {
            throw new Error(
                `${SCRIPT}: ${file} sets ${css} to ${token.$value}, not the ${figma} this corrects. ` +
                    'The kit has changed it: check the new value, then update or remove the correction.',
            );
        }
        token.$value = value;
        notes.push(`${css} in ${file} by ${SCRIPT}`);
    }

    for (const [file, theme] of themes) {
        const changed = writeJson(path.join(tokensDir, file), theme);
        log(`Corrected ${file}: ${changed ? 'changed' : 'no change'}`);
    }
    // Before the derived notes, wherever an earlier build left them, so the key order never depends on the run.
    const { corrected: _, derived, ...rest } = manifest.source;
    manifest.source = {
        ...rest,
        ...(notes.length ? { corrected: notes.join('; ') } : {}),
        ...(derived ? { derived } : {}),
    };
    writeJson(manifestPath, manifest);
    return notes;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
    correctTokens(path.resolve(import.meta.dirname, '..', 'tokens'));
}
