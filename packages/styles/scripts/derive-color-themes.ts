/**
 * Derives ptrn's color themes from the USWDS `default` theme. The kit's two themes, `default` and `project-theme`, are
 * both blue on gray, so choosing between them barely changes a page. The model is the agency themes of state design
 * systems such as Oklahoma's and California's: one shared system, a handful of themes named after places in nature,
 * each a different palette. Each theme here is `default` with its five role ladders (primary, secondary, the two
 * accents and base) and its focus ring moved to other USWDS color families, and with its own corner shape.
 *
 * Every tone keeps its grade and only the family changes. USWDS grades are set by luminance, so the contrast built into
 * `default` holds by construction: white text on the grade 60 `medium` tones, a grade 70 link on white. Red stays out
 * of the primaries because it means error, and gold because at the grade that carries white text it reads as olive. The
 * state colors (info, success, warning, error, emergency) keep their meaning and stay as they are.
 *
 * `npm run build` runs this before the dark rule (scripts/derive-dark-theme.ts), which then gives each theme here its
 * `-dark` version. Edit the themes below, not the token files: the next build rewrites
 * `tokens/uswds-theme/<theme>.tokens.json`.
 */
import fs from 'node:fs';
import path from 'node:path';

type Role = 'primary' | 'secondary' | 'accent-cool' | 'accent-warm' | 'base';
type Leaf = { $value: unknown; [key: string]: unknown };
type Group = { [key: string]: Group | Leaf };
type Manifest = {
    source?: { derived?: string; [key: string]: unknown };
    collections: { theme?: boolean; modes?: string[]; files?: Record<string, string>; [key: string]: unknown }[];
};

type Corners = 'default' | 'round' | 'square';
type ColorTheme = { families: Record<Role, string>; corners: Corners };

/**
 * The color themes, by name: the USWDS family each role ladder takes (base takes one of the three grays) and the corner
 * shape. Components round their corners with the theme's `border-radius` tokens, so the shape reaches every component.
 */
export const COLOR_THEMES: Record<string, ColorTheme> = {
    forest: {
        families: {
            primary: 'green-cool',
            secondary: 'gold',
            'accent-cool': 'mint-cool',
            'accent-warm': 'orange',
            base: 'gray-warm',
        },
        corners: 'round',
    },
    lagoon: {
        families: {
            primary: 'mint-cool',
            secondary: 'orange-warm',
            'accent-cool': 'cyan',
            'accent-warm': 'gold',
            base: 'gray',
        },
        corners: 'round',
    },
    plum: {
        families: {
            primary: 'violet',
            secondary: 'magenta',
            'accent-cool': 'indigo-cool',
            'accent-warm': 'orange',
            base: 'gray-cool',
        },
        corners: 'default',
    },
    berry: {
        families: {
            primary: 'magenta',
            secondary: 'violet-warm',
            'accent-cool': 'mint-cool',
            'accent-warm': 'orange-warm',
            base: 'gray-warm',
        },
        corners: 'round',
    },
    clay: {
        families: {
            primary: 'orange',
            secondary: 'gold',
            'accent-cool': 'cyan',
            'accent-warm': 'red-warm',
            base: 'gray-warm',
        },
        corners: 'square',
    },
};

/** The `border-radius` tokens of each corner shape. `default` keeps the kit's 2, 4 and 8 pixels. */
const CORNERS: Record<Exclude<Corners, 'default'>, Record<'sm' | 'md' | 'lg', string>> = {
    round: { sm: '{spacing.usa.spacing.05}', md: '{spacing.usa.spacing.1}', lg: '{spacing.usa.spacing.2}' },
    square: { sm: '{spacing.usa.spacing.0}', md: '{spacing.usa.spacing.2px}', lg: '{spacing.usa.spacing.05}' },
};

const SOURCE_MODE = 'default';
const SCRIPT = 'scripts/derive-color-themes.ts';
const ROLES: Role[] = ['primary', 'secondary', 'accent-cool', 'accent-warm', 'base'];
const themeFile = (mode: string) => `uswds-theme/${mode}.tokens.json`;

const isLeaf = (node: Group | Leaf): node is Leaf => '$value' in node;
/** `{color.usa.color.<family>.<grade>}` or the same under `general.` into its family and grade. */
const primitive = (value: unknown) => {
    const match = typeof value === 'string' && value.match(/^\{(?:color|general)\.usa\.color\.([a-z-]+?)\.(\d+v?)\}$/);
    return match ? { family: match[1], grade: match[2] } : undefined;
};
/** The same grade in another family. The grays have no vivid grades, so a vivid tone takes the plain one there. */
const inFamily = (value: unknown, family: string) => {
    const ref = primitive(value);
    if (!ref) return undefined;
    const grade = family.startsWith('gray') ? ref.grade.replace(/v$/, '') : ref.grade;
    return `{color.usa.color.${family}.${grade}}`;
};
const group = (tree: Group, segments: string[]) => {
    const found = segments.reduce<Group | Leaf | undefined>(
        (current, key) => (current && !isLeaf(current) ? current[key] : undefined),
        tree,
    );
    if (!found) throw new Error(`${segments.join('.')} is missing from ${themeFile(SOURCE_MODE)}`);
    return found;
};

/** Writes one color theme and says whether the file changed. */
function deriveColorTheme(tokensDir: string, name: string, { families, corners }: ColorTheme): boolean {
    const source: Group = JSON.parse(fs.readFileSync(path.join(tokensDir, themeFile(SOURCE_MODE)), 'utf8'));
    const theme = structuredClone(source);

    for (const role of ROLES) {
        const ladder = group(theme, ['uswds-theme', 'theme', 'color', role]);
        if (isLeaf(ladder)) throw new Error(`theme.color.${role} is a token, not a ladder`);
        for (const leaf of Object.values(ladder)) {
            // A tone the kit leaves empty (`none`) has no grade and stays empty.
            if (isLeaf(leaf)) leaf.$value = inFamily(leaf.$value, families[role]) ?? leaf.$value;
        }
    }
    const focus = group(theme, ['uswds-theme', 'theme', 'global', 'focus-color']);
    if (isLeaf(focus)) focus.$value = inFamily(focus.$value, families.primary) ?? focus.$value;
    if (corners !== 'default') {
        for (const [size, value] of Object.entries(CORNERS[corners])) {
            const radius = group(theme, ['uswds-theme', 'theme', 'border-radius', size]);
            if (isLeaf(radius)) radius.$value = value;
        }
    }

    const file = path.join(tokensDir, themeFile(name));
    const next = `${JSON.stringify(theme, null, 4)}\n`;
    const changed = !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== next;
    if (changed) fs.writeFileSync(file, next);
    console.log(`Derived ${themeFile(name)} from ${themeFile(SOURCE_MODE)}: ${changed ? 'changed' : 'no change'}`);
    return changed;
}

/**
 * Writes every color theme and lists each in the manifest after the light themes already there (the dark rule then
 * places each dark version after its light one). Returns the themes it wrote, or undefined when the tokens have no
 * theme collection or no `default` to derive from.
 */
export function deriveColorThemes(tokensDir: string): string[] | undefined {
    const manifestPath = path.join(tokensDir, 'manifest.json');
    if (!fs.existsSync(manifestPath) || !fs.existsSync(path.join(tokensDir, themeFile(SOURCE_MODE)))) return undefined;
    const manifest: Manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const collection = manifest.collections.find((item) => item.theme);
    if (!collection?.modes || !collection.files) return undefined;

    const names = Object.keys(COLOR_THEMES);
    for (const name of names) deriveColorTheme(tokensDir, name, COLOR_THEMES[name]);

    // A theme an earlier run wrote but the list no longer has (renamed or removed) leaves the manifest, and its files
    // go, its dark version's included. The notes in source.derived say which themes this script wrote.
    const before = JSON.stringify(manifest);
    const written = [
        ...(manifest.source?.derived ?? '').matchAll(
            /uswds-theme\/([a-z0-9-]+)\.tokens\.json by scripts\/derive-color-themes\.ts/g,
        ),
    ].map((match) => match[1]);
    const dropped = written.filter((name) => !names.includes(name)).flatMap((name) => [name, `${name}-dark`]);
    for (const mode of dropped) fs.rmSync(path.join(tokensDir, themeFile(mode)), { force: true });
    collection.modes = [
        ...collection.modes.filter((mode) => !names.includes(mode) && !dropped.includes(mode)),
        ...names,
    ];
    collection.files = Object.fromEntries(collection.modes.map((mode) => [mode, themeFile(mode)]));
    // Keep what other rules recorded in source.derived and replace only this script's notes.
    const others = (manifest.source?.derived ?? '').split('; ').filter((note) => note && !note.includes(SCRIPT));
    const notes = names.map((name) => `${themeFile(name)} by ${SCRIPT} from ${themeFile(SOURCE_MODE)}`);
    manifest.source = { ...manifest.source, derived: [...others, ...notes].join('; ') };
    if (JSON.stringify(manifest) !== before) fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 4)}\n`);
    return names;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
    if (!deriveColorThemes(path.resolve(import.meta.dirname, '..', 'tokens'))?.length)
        throw new Error('tokens/ has no default theme to derive from');
}
